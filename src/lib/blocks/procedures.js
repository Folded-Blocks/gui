import * as Blockly from 'blockly';
import minusUrl from '../assets/minus.svg?url';
import plusUrl from '../assets/plus.svg?url';
import { FieldButton } from './fields.js';

const TYPES = [
	['label', 'label'],
	['string', 'string'],
	['number', 'number'],
	['boolean', 'boolean'],
	['array', 'array'],
	['dropdown', 'dropdown'],
	['statement', 'statement']
];

const CHECKS = { string: 'String', number: 'Number', boolean: 'Boolean', array: 'Array' };

const optionsOf = (part) =>
	(part.value ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);

const reports = (part) => part.type !== 'label' && part.type !== 'statement';

export function getParts(def) {
	return Array.from({ length: def.partCount_ }, (_, k) => ({
		type: def.getFieldValue('TYPE' + (k + 1)),
		value: def.getFieldValue('VALUE' + (k + 1))
	}));
}

function returnsOf(def) {
	const returns = def
		.getDescendants(false)
		.filter((b) => b.type === 'procedure_return' && !b.isInsertionMarker());
	const values = returns
		.map((b) => b.getInputTargetBlock('VALUE'))
		.filter((v) => !(v?.type === 'call' && v.proc_.id === def.id));
	const arrays = values.every((v) => v?.outputConnection.getCheck()?.includes('Array'));
	return values.length && arrays ? 'Array' : returns.length > 0;
}

const signature = (def) => ({
	name: def.getFieldValue('NAME'),
	parts: getParts(def),
	returns: returnsOf(def)
});

Blockly.Extensions.registerMutator(
	'procedure_define',
	{
		saveExtraState() {
			return this.partCount_ ? { partCount: this.partCount_ } : null;
		},

		loadExtraState(state) {
			this.setPartCount_(state?.partCount ?? 0);
		},

		setPartCount_(n) {
			while (this.partCount_ < n) {
				const i = ++this.partCount_;
				const type = new Blockly.FieldDropdown(TYPES);
				type.setValue('number');
				this.appendDummyInput('PART' + i)
					.appendField('argument')
					.appendField(type, 'TYPE' + i)
					.appendField(new Blockly.FieldTextInput('arg' + i), 'VALUE' + i);
				this.moveInputBefore('PART' + i, 'BODY');
			}
			while (this.partCount_ > n) {
				this.removeInput('PART' + this.partCount_);
				this.partCount_--;
			}
		},

		step_(delta) {
			const before = JSON.stringify(this.saveExtraState());
			this.setPartCount_(Math.max(0, this.partCount_ + delta));
			const after = JSON.stringify(this.saveExtraState());
			if (before !== after) {
				Blockly.Events.fire(new Blockly.Events.BlockChange(this, 'mutation', null, before, after));
			}
		}
	},

	function () {
		this.setMutator(null);
		this.partCount_ = 0;
		this.inputList[0]
			.appendField(new FieldButton(plusUrl, () => this.step_(1)))
			.appendField(new FieldButton(minusUrl, () => this.step_(-1)));
	}
);

Blockly.Extensions.registerMutator(
	'procedure_call',
	{
		saveExtraState() {
			return { ...this.proc_, values: this.values_ };
		},

		loadExtraState(state) {
			this.proc_.id = state.id;
			this.values_ = state.values ?? {};
			this.update_(state.name, state.parts ?? [], state.returns ?? false);
		},

		setShape_(returns) {
			if (this.returns_ === returns) return;
			const check = returns === 'Array' ? 'Array' : null;
			const hadOutput = !!this.returns_;
			this.returns_ = returns;
			if (returns && hadOutput) {
				this.outputConnection.setCheck(check);
				return;
			}

			// Detach everything first
			this.unplug(true);
			this.getNextBlock()?.unplug();

			if (returns) {
				this.setPreviousStatement(false);
				this.setNextStatement(false);
				this.setOutput(true, check);
			} else {
				this.setOutput(false);
				this.setPreviousStatement(true);
				this.setNextStatement(true);
			}
		},

		dropPart_(i) {
			const child = this.getInputTargetBlock('PART' + i);
			if (child && !child.isShadow()) child.unplug();
			this.removeInput('PART' + i);
			delete this.kinds_[i];
			delete this.values_[i];
		},

		update_(name, parts, returns) {
			this.proc_ = { ...this.proc_, name, parts, returns };
			this.setShape_(returns);
			this.getField('NAME').setValue(name);

			parts.forEach((part, k) => {
				const i = k + 1;
				const key = 'PART' + i;
				const kind = part.type === 'dropdown' ? 'dropdown:' + part.value : part.type;

				if (this.kinds_[i] !== kind) {
					if (this.getInput(key)) this.dropPart_(i);

					if (part.type === 'label') {
						this.appendDummyInput(key).appendField(new Blockly.FieldLabel(part.value), 'TEXT' + i);
					} else if (part.type === 'statement') {
						this.appendStatementInput(key);
					} else if (part.type === 'dropdown') {
						const options = optionsOf(part);
						const field = new Blockly.FieldDropdown(options.map((o) => [o, o]));
						if (options.includes(this.values_[i])) field.setValue(this.values_[i]);
						field.setValidator((v) => {
							this.values_[i] = v;
							return v;
						});
						this.appendDummyInput(key).appendField(field, 'OPT' + i);
					} else {
						this.appendValueInput(key).setCheck(CHECKS[part.type]);
					}
					this.kinds_[i] = kind;

					// A part replaced in the middle has to go back in order
					const next = 'PART' + (i + 1);
					this.moveInputBefore(key, this.getInput(next) ? next : null);
				}

				if (part.type === 'label') this.getField('TEXT' + i).setValue(part.value);
				if (part.type === 'dropdown') this.values_[i] = this.getFieldValue('OPT' + i);
			});

			for (let i = this.shown_; i > parts.length; i--) this.dropPart_(i);
			this.shown_ = parts.length;
		}
	},
	function () {
		this.setMutator(null);
		this.proc_ = { id: null, name: '', parts: [], returns: false };
		this.returns_ = false;
		this.kinds_ = [];
		this.values_ = {};
		this.shown_ = 0;
	}
);

Blockly.Extensions.registerMutator(
	'procedure_arg',
	{
		saveExtraState() {
			return { index: this.index_, options: this.options_, array: this.array_ };
		},

		loadExtraState(state) {
			this.setArg_(state?.index ?? 0, state?.options ?? []);
			this.setArray_(!!state?.array);
		},

		setArray_(array) {
			if (this.array_ === array) return;
			this.array_ = array;
			this.outputConnection.setCheck(array ? 'Array' : 'Number');
		},

		setArg_(index, options) {
			this.index_ = index;
			this.options_ = options;
			const input = this.getInput('ARG');
			if (!input) return;
			const has = (name) => input.fieldRow.some((f) => f.name === name);

			if (options.length) {
				if (has('NAME')) input.removeField('NAME');
				if (!has('OPT')) {
					input.appendField(new Blockly.FieldDropdown(options.map((o) => [o, o])), 'OPT');
				}
			} else {
				if (has('OPT')) input.removeField('OPT');
				if (!has('NAME')) {
					input.appendField(new Blockly.FieldLabelSerializable('input'), 'NAME');
				}
			}
		}
	},
	function () {
		this.setMutator(null);
		this.index_ = 0;
		this.options_ = [];
		this.array_ = false;
		this.setArg_(0, []);
	}
);

function syncCalls(workspace) {
	workspace.addChangeListener((e) => {
		if (e.isUiEvent) return;

		const defs = new Map(
			workspace.getBlocksByType('procedure_define', false).map((d) => [d.id, d])
		);
		for (const call of workspace.getBlocksByType('call', false)) {
			const def = defs.get(call.proc_.id);
			if (!def) continue;
			const { name, parts, returns } = signature(def);
			if (
				name !== call.proc_.name ||
				returns !== call.proc_.returns ||
				JSON.stringify(parts) !== JSON.stringify(call.proc_.parts)
			) {
				call.update_(name, parts, returns);
			}
		}

		// An argument reads from whichever definition it's inside, so take the name from there
		for (const arg of workspace.getBlocksByType('procedure_arg', false)) {
			const def = defs.get(arg.getRootBlock().id);
			const part = def && getParts(def).filter(reports)[arg.index_];
			if (!part) continue;
			arg.setArray_(part.type === 'array');
			if (part.type === 'dropdown') continue;
			const name = part.value || 'input';
			const field = arg.getField('NAME');
			if (!field || field.getValue() === name) continue;
			Blockly.Events.disable(); // Keep this out of the undo history
			try {
				field.setValue(name);
			} finally {
				Blockly.Events.enable();
			}
		}

		for (const ret of workspace.getBlocksByType('procedure_return', false)) {
			if (ret.isInsertionMarker()) continue;
			const text =
				ret.getRootBlock().type === 'procedure_define'
					? null
					: "'Return' only works inside of a 'define' block.";
			if ((ret.warned_ ?? null) !== text) {
				ret.setWarningText(text);
				ret.warned_ = text;
			}
		}
	});
}

function flyoutItems(workspace) {
	const defs = workspace.getBlocksByType('procedure_define', false);
	const items = [
		{ kind: 'block', type: 'procedure_define' },
		{
			kind: 'block',
			type: 'procedure_return',
			inputs: { VALUE: { shadow: { type: 'shadow_num', fields: { NUM: 0 } } } }
		}
	];

	for (const def of defs) {
		items.push({ kind: 'block', type: 'call', extraState: { id: def.id, ...signature(def) } });
	}

	// A reporter for each input a definition has, labels and statements don't have one
	for (const def of defs) {
		const { name, parts } = signature(def);
		const inputs = parts.filter(reports);
		if (!inputs.length) continue;
		items.push({ kind: 'label', text: name });
		inputs.forEach((part, index) => {
			const options = part.type === 'dropdown' ? optionsOf(part) : [];
			items.push({
				kind: 'block',
				type: 'procedure_arg',
				extraState: { index, options, array: part.type === 'array' },
				fields: options.length ? {} : { NAME: part.value || 'input' }
			});
		});
	}
	return items;
}

export function setupProcedures(workspace) {
	syncCalls(workspace);

	const refresh = () => {
		const toolbox = workspace.getToolbox();
		const category = toolbox?.getToolboxItems().find((item) => item.getName?.() === 'Procedures');
		if (!category) return;
		category.updateFlyoutContents(flyoutItems(workspace));
		toolbox.refreshSelection();
	};

	// Only refresh when the definitions actually changed, so we can't loop
	let last = '';
	workspace.addChangeListener((e) => {
		if (e.isUiEvent) return;
		const defs = workspace.getBlocksByType('procedure_define', false);
		const key = JSON.stringify(defs.map((d) => [d.id, signature(d)]));
		if (key === last) return;
		last = key;
		setTimeout(refresh, 0);
	});

	refresh();
}
