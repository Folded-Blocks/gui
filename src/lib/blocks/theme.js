import * as Blockly from 'blockly';

const style = (hex, extra = {}) => ({
	colourPrimary: hex,
	colourSecondary: Blockly.utils.colour.blend('#ffffff', hex, 0.25),
	colourTertiary: Blockly.utils.colour.blend('#000000', hex, 0.2)
});

export const theme = Blockly.Theme.defineTheme('folded', {
	name: 'folded',
	base: Blockly.Themes.Zelos,
	startHats: true,
	blockStyles: {
		event_blocks: style('#f55050'),
		motion_blocks: style('#46c64f'),
		control_blocks: style('#5162e0'),
		logic_blocks: style('#5162e0'),
		operator_blocks: style('#f58c3c'),
		procedure_blocks: style('#ff66de'),
		uncategorized_blocks: style('#aaaaaa')
	},
	fontStyle: {
		family: "'Adwaita Sans', sans-serif",
		weight: 'bold',
		size: 14
	}
});
