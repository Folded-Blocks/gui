<script>
	import '#lib/blocks/defs.js';
	import '#lib/blocks/renderer.js';
	import { theme } from '#lib/blocks/theme.js';
	import { toolbox } from '#lib/blocks/toolbox.js';
	import { ContinuousFlyout, registerContinuousToolbox } from '@blockly/continuous-toolbox';
	import '@fontsource/adwaita-sans';
	import * as Blockly from 'blockly';
	import { onMount } from 'svelte';
	import { setupProcedures } from './blocks/procedures.js';
	import { fillEmptyInputs } from './blocks/shadows.js';

	class FixedFlyout extends ContinuousFlyout {
		getFlyoutScale() {
			return 0.8;
		}

		selectCategoryByScrollPosition(position) {
			super.selectCategoryByScrollPosition(position + 1);
		}
	}

	let container;
	let workspace;

	export function getProgram() {
		return Blockly.serialization.workspaces.save(workspace);
	}

	export function loadProgram(program) {
		const previous = getProgram();
		try {
			Blockly.serialization.workspaces.load(program, workspace);
		} catch (e) {
			Blockly.serialization.workspaces.load(previous, workspace);
			throw e;
		}
	}

	export function getXml() {
		return Blockly.Xml.domToPrettyText(Blockly.Xml.workspaceToDom(workspace));
	}

	onMount(() => {
		registerContinuousToolbox();
		workspace = Blockly.inject(container, {
			toolbox,
			theme,
			renderer: 'folded',
			plugins: {
				flyoutsVerticalToolbox: FixedFlyout,
				metricsManager: 'ContinuousMetrics',
				toolbox: 'ContinuousToolbox'
			},
			trashcan: true,
			move: {
				scrollbars: {
					horizontal: true,
					vertical: true
				},
				drag: true,
				wheel: false
			},
			zoom: {
				controls: true,
				wheel: true,
				startScale: 1.0,
				maxScale: 3,
				minScale: 0.3,
				scaleSpeed: 1.2,
				pinch: true
			},
			grid: { spacing: 20, length: 3, colour: '#ccc', snap: true }
		});
		workspace.getFlyout()?.setRecyclingEnabled(false);
		fillEmptyInputs(workspace);
		setupProcedures(workspace);
		return () => workspace.dispose();
	});
</script>

<div bind:this={container} class="editor"></div>
