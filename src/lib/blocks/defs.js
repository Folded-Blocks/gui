// defs as in definitions
import { registerFieldAngle } from '@blockly/field-angle';
import * as Blockly from 'blockly';
import RotateCcw from 'lucide-static/icons/rotate-ccw.svg?raw';
import RotateCw from 'lucide-static/icons/rotate-cw.svg?raw';
import { defineBlocks } from './expandable.js';
import './fields.js';
import { TYPES } from './procedures.js';
// I could do import { RotateCcw, RotateCw } from 'lucide-static'; but build times get slow

registerFieldAngle();

Blockly.Extensions.register('shadow_colour', function () {
	const setParent = this.setParent;
	this.setParent = function (parent) {
		setParent.call(this, parent);
		if (parent) this.setStyle(parent.getStyleName());
	};
});

defineBlocks([
	{
		type: 'when_project',
		message0: 'when project %1',
		args0: [
			{
				type: 'field_dropdown',
				name: 'EVENT',
				options: [
					['run', 'RUN'],
					['stopped', 'STOPPED'] // placeholder
				]
			}
		],
		message1: '%1',
		args1: [{ type: 'input_statement', name: 'DO' }],
		style: 'event_blocks'
	},
	{
		type: 'change_x',
		message0: 'change x by %1',
		args0: [{ type: 'input_value', name: 'DX', check: 'Number' }],
		previousStatement: null,
		nextStatement: null,
		style: 'motion_blocks'
	},
	{
		type: 'change_y',
		message0: 'change y by %1',
		args0: [{ type: 'input_value', name: 'DY', check: 'Number' }],
		previousStatement: null,
		nextStatement: null,
		style: 'motion_blocks'
	},
	{
		type: 'set_position',
		message0: 'set %1 to %2',
		args0: [
			{
				type: 'field_dropdown',
				name: 'AXIS',
				options: [
					['x', 'X'],
					['y', 'Y']
				]
			},
			{ type: 'input_value', name: 'VALUE', check: 'Number' }
		],
		previousStatement: null,
		nextStatement: null,
		style: 'motion_blocks'
	},
	{
		type: 'turn',
		message0: 'turn %1 %2',
		args0: [
			{ type: 'input_value', name: 'DEGREES', check: 'Number' },
			{
				type: 'field_dropdown',
				name: 'DIR',
				options: [
					[
						{
							src: `data:image/svg+xml;utf8,${encodeURIComponent(RotateCw.replace('currentColor', 'white'))}`,
							width: 18,
							height: 18,
							alt: 'clockwise'
						},
						'CW'
					],
					[
						{
							src: `data:image/svg+xml;utf8,${encodeURIComponent(RotateCcw.replace('currentColor', 'white'))}`,
							width: 18,
							height: 18,
							alt: 'counter-clockwise'
						},
						'CCW'
					]
				]
			}
		],
		previousStatement: null,
		nextStatement: null,
		style: 'motion_blocks'
	},
	{
		type: 'position',
		message0: '%1 position',
		args0: [
			{
				type: 'field_dropdown',
				name: 'AXIS',
				options: [
					['x', 'X'],
					['y', 'Y']
				]
			}
		],
		output: 'Number',
		style: 'uncategorized_blocks'
	},
	{
		type: 'position_xy',
		message0: 'position',
		output: 'Array',
		style: 'motion_blocks'
	},
	{
		type: 'new_array',
		message0: 'new array',
		message1: '%1',
		args1: [
			{ type: 'input_value', name: 'ITEM1', check: ['String', 'Number', 'Boolean', 'Array'] }
		],
		inputsInline: true,
		output: 'Array',
		style: 'operator_blocks',
		expandable: { empty: 'blank array' }
	},
	{
		type: 'item_of',
		message0: 'item %1 of %2',
		args0: [
			{ type: 'input_value', name: 'INDEX', check: 'Number' },
			{ type: 'input_value', name: 'LIST', check: 'Array' }
		],
		inputsInline: true,
		output: null,
		style: 'operator_blocks'
	},
	{
		type: 'repeat',
		message0: 'repeat %1 times',
		args0: [{ type: 'input_value', name: 'TIMES', check: 'Number' }],
		message1: '%1',
		args1: [{ type: 'input_statement', name: 'DO' }],
		previousStatement: null,
		nextStatement: null,
		style: 'control_blocks'
	},
	{
		type: 'set_fps',
		message0: 'set framerate to %1',
		args0: [{ type: 'input_value', name: 'FPS', check: 'Number' }],
		previousStatement: null,
		nextStatement: null,
		style: 'control_blocks'
	},
	{
		type: 'while',
		message0: 'while %1',
		args0: [{ type: 'input_value', name: 'COND', check: ['Boolean', 'Number'] }],
		message1: '%1',
		args1: [{ type: 'input_statement', name: 'DO' }],
		previousStatement: null,
		nextStatement: null,
		style: 'control_blocks'
	},
	{
		type: 'if',
		message0: 'if %1',
		args0: [{ type: 'input_value', name: 'IF0', check: ['Boolean', 'Number'] }],
		message1: '%1',
		args1: [{ type: 'input_statement', name: 'DO0' }],
		message2: 'else if %1',
		args2: [{ type: 'input_value', name: 'IF1', check: ['Boolean', 'Number'] }],
		message3: '%1',
		args3: [{ type: 'input_statement', name: 'DO1' }],
		message4: 'else %1',
		args4: [{ type: 'input_dummy', name: 'ELSE_LABEL' }],
		message5: '%1',
		args5: [{ type: 'input_statement', name: 'ELSE' }],
		previousStatement: null,
		nextStatement: null,
		style: 'control_blocks',
		expandable: true
	},
	{
		type: 'wait',
		message0: 'wait %1 %2',
		args0: [
			{ type: 'input_value', name: 'TIME', check: 'Number' },
			{
				type: 'field_dropdown',
				name: 'UNIT',
				options: [
					['seconds', 'S'],
					['milliseconds', 'MS']
				]
			}
		],
		previousStatement: null,
		nextStatement: null,
		style: 'control_blocks'
	},
	{
		type: 'shadow_num',
		message0: '%1',
		args0: [{ type: 'field_number', name: 'NUM', value: 0 }],
		output: null,
		extensions: ['shadow_colour'],
		style: 'uncategorized_blocks'
	},
	{
		type: 'shadow_str',
		message0: '%1',
		args0: [{ type: 'field_input', name: 'TEXT', text: 'a' }],
		output: null,
		extensions: ['shadow_colour'],
		style: 'uncategorized_blocks'
	},
	{
		type: 'shadow_angle',
		message0: '%1',
		args0: [{ type: 'field_angle', name: 'ANGLE', angle: 90 }],
		output: null,
		extensions: ['shadow_colour'],
		style: 'uncategorized_blocks'
	},
	{
		type: 'shadow_bool',
		message0: '%1',
		args0: [{ type: 'field_toggle', name: 'BOOL', value: false }],
		output: 'Boolean',
		extensions: ['shadow_colour'],
		style: 'uncategorized_blocks'
	},
	{
		type: 'arithmetic',
		message0: '%1',
		args0: [{ type: 'input_value', name: 'NUM0', check: 'Number' }],
		message1: '%1 %2',
		args1: [
			{ type: 'input_dummy', name: 'OP1' },
			{
				type: 'field_dropdown',
				name: 'OP1',
				options: [
					['+', 'ADD'],
					['-', 'SUB'],
					['*', 'MUL'],
					['/', 'DIV']
				]
			}
		],
		message2: '%1',
		args2: [{ type: 'input_value', name: 'NUM1', check: 'Number' }],
		output: 'Number',
		style: 'operator_blocks',
		expandable: true
	},
	{
		type: 'logic',
		message0: '%1 %2 %3',
		args0: [
			{ type: 'input_value', name: 'A', check: ['Boolean', 'Number'] },
			{
				type: 'field_dropdown',
				name: 'OP',
				options: [
					['and', 'AND'],
					['or', 'OR'],
					['xor', 'XOR'],
					['nand', 'NAND'],
					['nor', 'NOR'],
					['xnor', 'XNOR']
				]
			},
			{ type: 'input_value', name: 'B', check: ['Boolean', 'Number'] }
		],
		inputsInline: true,
		output: 'Boolean',
		style: 'operator_blocks'
	},
	{
		type: 'not',
		message0: 'not %1',
		args0: [{ type: 'input_value', name: 'VALUE', check: ['Boolean', 'Number'] }],
		output: 'Boolean',
		style: 'operator_blocks'
	},
	{
		type: 'join',
		message0: 'join %1',
		args0: [{ type: 'input_value', name: 'TEXT0', check: ['String', 'Number', 'Boolean'] }],
		message1: '%1',
		args1: [{ type: 'input_value', name: 'TEXT1', check: ['String', 'Number', 'Boolean'] }],
		inputsInline: true,
		output: ['String', 'Number'],
		style: 'operator_blocks',
		expandable: true
	},
	{
		type: 'procedure_define',
		message0: 'define %1',
		args0: [{ type: 'field_input', name: 'NAME', text: 'my block' }],
		message1: 'argument %1 %2 %3',
		args1: [
			{ type: 'field_dropdown', name: 'TYPE1', options: TYPES },
			{ type: 'field_input', name: 'VALUE1' },
			{ type: 'input_dummy', name: 'PART1' }
		],
		message2: '%1',
		args2: [{ type: 'input_statement', name: 'BODY' }],
		style: 'procedure_blocks',
		expandable: {
			key: 'part',
			buttons: 'end',
			optional: false,
			onAdd(block, n) {
				block.setFieldValue('number', 'TYPE' + n);
				block.setFieldValue('arg' + n, 'VALUE' + n);
			}
		}
	},
	{
		type: 'call',
		message0: '%1',
		args0: [{ type: 'field_label', name: 'NAME', text: '' }],
		inputsInline: true,
		previousStatement: null,
		nextStatement: null,
		style: 'procedure_blocks',
		mutator: 'procedure_call'
	},
	{
		type: 'procedure_arg',
		message0: '%1',
		args0: [{ type: 'input_dummy', name: 'ARG' }],
		output: 'Number',
		style: 'procedure_blocks',
		mutator: 'procedure_arg'
	},
	{
		type: 'procedure_return',
		message0: 'return %1',
		args0: [{ type: 'input_value', name: 'VALUE' }],
		previousStatement: null,
		style: 'procedure_blocks'
	}
]);
