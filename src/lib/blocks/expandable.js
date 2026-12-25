import * as Blockly from 'blockly';
import minusUrl from '../assets/minus.svg?url';
import plusUrl from '../assets/plus.svg?url';

const camel = (s) =>
	s
		.trim()
		.replace(/[^a-z0-9]+(.)?/gi, (_, c) => (c ? c.toUpperCase() : ''))
		.replace(/^./, (c) => c.toLowerCase());

const pascal = (s) => camel(s).replace(/^./, (c) => c.toUpperCase());

const label = (i) =>
	i?.fieldRow?.find((f) => !(f instanceof Blockly.FieldImage) && f.getText?.())?.getText?.() ?? '';

const rows = (b) =>
	b.inputList.reduce((m, i) => {
		const x = /^(.+?)(\d+)$/.exec(i.name);
		if (x) (m[+x[2]] ??= []).push(i);
		return m;
	}, {});

export const last = (b) => Math.max(0, ...Object.keys(rows(b)).map(Number));

const optional = (b, s) => b.inputList.filter((i) => s.some((x) => x.name === i.name));

const trailing = (b) => {
	const l = b.inputList.filter((i) => /^(.+?)(\d+)$/.test(i.name)).pop();
	return l
		? b.inputList.slice(b.inputList.indexOf(l) + 1).filter((i) => !/^(.+?)(\d+)$/.test(i.name))
		: [];
};

const fieldSpec = (f, json) => ({ name: f.name, json: json[f.name], text: f.getText() });

const makeField = (s) =>
	s.json ? Blockly.fieldRegistry.fromJson(s.json) : new Blockly.FieldLabel(s.text);

const describe = (json) => (i) => ({
	name: i.name,
	type: i.type,
	check: i.type === Blockly.inputs.inputTypes.VALUE ? i.connection.getCheck() : null,
	label: label(i),
	fields: i.fieldRow
		.filter((f) => !(f instanceof Blockly.FieldImage))
		.map((f) => fieldSpec(f, json))
});

const append = (b, s, n) => {
	const i =
		s.type === Blockly.inputs.inputTypes.STATEMENT
			? b.appendStatementInput(n)
			: s.type === Blockly.inputs.inputTypes.DUMMY
				? b.appendDummyInput(n)
				: b.appendValueInput(n);
	if (s.check) i.setCheck(s.check);
	const suffix = /\d+$/.exec(n)?.[0] ?? '';
	if (s.fields?.length) {
		s.fields.forEach((f) =>
			i.appendField(makeField(f), f.name ? f.name.replace(/\d+$/, '') + suffix : undefined)
		);
	} else if (s.label) i.appendField(s.label);
	return i;
};

const remove = (b, i) => {
	const t = b.getInputTargetBlock(i.name);
	if (t && !t.isShadow()) t.unplug();
	b.removeInput(i.name);
};

const addRow = (b, n, t) => t.forEach((s) => append(b, s, s.name.replace(/\d+$/, n)));

const removeRow = (b, n) => (rows(b)[n] ?? []).forEach((i) => remove(b, i));

const order = (b, s) => {
	const o = optional(b, s.trailing)[0];
	if (o) {
		Object.keys(rows(b))
			.map(Number)
			.sort((a, c) => a - c)
			.forEach((n) => rows(b)[n].forEach((i) => b.moveInputBefore(i.name, o.name)));
	}
};

function merge(b, json) {
	for (const i of [...b.inputList]) {
		if (i.name || !i.fieldRow.length) continue;
		const prev = b.inputList[b.inputList.indexOf(i) - 1];
		if (!prev || prev.fieldRow.length) continue;
		i.fieldRow.slice().forEach((f) => prev.appendField(makeField(fieldSpec(f, json)), f.name));
		b.removeInput(i.name);
	}
}

const quietly = (f) => {
	Blockly.Events.disable();
	try {
		f();
	} finally {
		Blockly.Events.enable();
	}
};

function setTitle(b, count, s) {
	if (!s.empty) return;
	const title = b.inputList[0].fieldRow.find((f) => f instanceof Blockly.FieldLabel);
	s.title ??= title.getText();
	quietly(() => title.setValue(count ? s.title : s.empty));
}

function setShape(b, count, on, s) {
	let max = last(b);
	while (max < count) {
		addRow(b, ++max, s.template);
		quietly(() => s.onAdd?.(b, max));
	}
	while (max > count) removeRow(b, max--);
	order(b, s);
	if (on && !optional(b, s.optional).length) s.optional.forEach((x) => append(b, x, x.name));
	else if (!on) optional(b, s.optional).forEach((i) => remove(b, i));
	order(b, s);
	setTitle(b, count, s);
}

function mutate(b, d) {
	const before = JSON.stringify(b.saveExtraState());
	let count = last(b);
	let on = optional(b, b.expandable_.optional).length > 0;
	if (d > 0) on || !b.expandable_.optional.length ? (count += 1) : (on = true);
	else if (on) on = false;
	else if (count > 0) count -= 1;
	const group = Blockly.Events.getGroup();
	if (!group) Blockly.Events.setGroup(true);
	setShape(b, count, on, b.expandable_);
	const after = JSON.stringify(b.saveExtraState());
	if (before !== after) {
		Blockly.Events.fire(new Blockly.Events.BlockChange(b, 'mutation', null, before, after));
	}
	Blockly.Events.setGroup(group);
}

function registerExpandable(name, json, options) {
	Blockly.Extensions.registerMutator(
		name,
		{
			saveExtraState() {
				const s = {};
				const n = last(this);
				if (n > 0) s[this.expandable_.key + 'Count'] = n;
				if (optional(this, this.expandable_.optional).length) {
					s['has' + pascal(this.expandable_.optional[0].label)] = true;
				}
				return Object.keys(s).length ? s : null;
			},
			loadExtraState(state) {
				let count = 0;
				let on = false;
				for (const [k, v] of Object.entries(state ?? {})) {
					if (k === this.expandable_.key + 'Count') count = +v || 0;
					else if (k.startsWith('has') && v) on = true;
				}
				setShape(this, count, on, this.expandable_);
			},
			mutationToDom() {
				const xml = Blockly.utils.xml.createElement('mutation');
				xml.setAttribute('count', String(last(this)));
				if (optional(this, this.expandable_.optional).length) xml.setAttribute('optional', 'true');
				return xml;
			},
			domToMutation(xml) {
				setShape(
					this,
					Number(xml.getAttribute('count')) || 0,
					xml.getAttribute('optional') === 'true',
					this.expandable_
				);
			}
		},
		function () {
			merge(this, json);
			const max = last(this);
			const template = max > 0 ? rows(this)[max].map(describe(json)) : [];
			const after = trailing(this).map(describe(json));
			this.expandable_ = {
				...options,
				template,
				trailing: after,
				optional: options.optional === false ? [] : after,
				key:
					options.key ||
					camel(template[0]?.label ?? '') ||
					(template[0]?.name ?? '').replace(/\d+$/, '').toLowerCase()
			};
			for (let i = max; i > 0; i -= 1) removeRow(this, i);
			optional(this, this.expandable_.optional).forEach((i) => remove(this, i));
			setTitle(this, 0, this.expandable_);
			this.setMutator(null);
			const row = this.inputList[0];
			const at = options.buttons === 'end' ? row.fieldRow.length : 0;
			row.insertFieldAt(
				at,
				new Blockly.FieldImage(plusUrl, 18, 18, 'add branch', () => mutate(this, 1))
			);
			row.insertFieldAt(
				at + 1,
				new Blockly.FieldImage(minusUrl, 18, 18, 'remove branch', () => mutate(this, -1))
			);
		}
	);
}

const fieldsOf = (def) =>
	Object.fromEntries(
		Object.keys(def)
			.filter((k) => /^args\d+$/.test(k))
			.flatMap((k) => def[k])
			.filter((a) => a.name && a.type.startsWith('field_'))
			.map((a) => [a.name, a])
	);

export function defineBlocks(defs) {
	Blockly.common.defineBlocksWithJsonArray(
		defs.map(({ expandable, ...def }) => {
			if (!expandable) return def;
			const mutator = 'expandable_' + def.type;
			registerExpandable(mutator, fieldsOf(def), expandable === true ? {} : expandable);
			return { ...def, mutator };
		})
	);
}
