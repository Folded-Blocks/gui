import * as Blockly from 'blockly';

const TICKET = 6; // After 5

const side = (height, up, right) => {
	const x = right ? 10 : -10;
	const y = up ? -height : height;
	return `h ${x} a ${6} ${height / 2} 0 0 ${right === up ? 1 : 0} 0 ${y} h ${-x} `;
};

class ConstantProvider extends Blockly.zelos.ConstantProvider {
	init() {
		super.init();
		this.TICKET = {
			...this.SQUARED,
			type: TICKET,
			width: () => 10,
			pathDown: (height) => side(height, false, false),
			pathUp: (height) => side(height, true, false),
			pathRightDown: (height) => side(height, false, true),
			pathRightUp: (height) => side(height, false, true)
		};

		const { HEXAGONAL, ROUND, SQUARE } = this.SHAPES;
		const padding = this.SHAPE_IN_SHAPE_PADDING;
		const gap = 3 * this.GRID_UNIT;
		padding[TICKET] = {};
		for (const inner of [0, HEXAGONAL, ROUND, SQUARE, TICKET]) padding[TICKET][inner] = gap;
		for (const outer of [HEXAGONAL, ROUND, SQUARE]) padding[outer][TICKET] = gap;
	}

	shapeFor(connection) {
		const checks = connection.getCheck() ?? connection.targetConnection?.getCheck();
		if (checks?.includes('String')) return this.ROUNDED;
		if (checks?.includes('Array')) return this.SQUARED;
		if (checks?.includes('Object')) return this.TICKET;
		return super.shapeFor(connection);
	}
}

class RenderInfo extends Blockly.zelos.RenderInfo {
	getNegativeSpacing_(elem) {
		if (this.outputConnection?.shape.type === TICKET && Blockly.blockRendering.Types.isIcon(elem)) {
			return 10 - this.constants_.SHAPE_IN_SHAPE_PADDING[TICKET][0];
		}
		return super.getNegativeSpacing_(elem);
	}
}

class Renderer extends Blockly.zelos.Renderer {
	makeConstants_() {
		return new ConstantProvider();
	}

	makeRenderInfo_(block) {
		return new RenderInfo(this, block);
	}
}

Blockly.blockRendering.register('folded', Renderer);
