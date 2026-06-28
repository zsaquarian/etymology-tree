<script lang="ts">
	import {
		Controls,
		type Edge,
		SvelteFlow,
		type Node,
		Background,
		BackgroundVariant
	} from '@xyflow/svelte';
	import { onMount } from 'svelte';
	import { layout, graphlib } from '@dagrejs/dagre';
	import '@xyflow/svelte/dist/style.css';
	import WordNode from '$lib/WordNode.svelte';
	import { tooltip } from '@svelte-plugins/tooltips';

	const connections = $state([] as { source: string; target: string }[]);
	let newWord = $state('');

	let nodes = $state.raw<Node[]>([]);

	let edges = $state.raw<Edge[]>([]);

	function getLayoutedElements(nodes, edges, options) {
		const g = new graphlib.Graph().setDefaultEdgeLabel(() => ({}));
		g.setGraph({ rankdir: options.direction, nodesep: 100, marginx: 100, marginy: 100 });

		edges.forEach((edge) => g.setEdge(edge.source, edge.target));
		nodes.forEach((node) =>
			g.setNode(node.id, {
				...node,
				width: node.measured?.width ?? 0,
				height: node.measured?.height ?? 0
			})
		);

		layout(g);

		return {
			nodes: nodes.map((node) => {
				const position = g.node(node.id);
				// We are shifting the dagre node position (anchor=center center) to the top left
				// so it matches the Svelte Flow node anchor point (top left).
				const x = position.x - (node.measured?.width ?? 0) / 2;
				const y = position.y - (node.measured?.height ?? 0) / 2;

				return {
					...node,
					position: { x, y },
					sourcePosition: options.direction === 'LR' ? 'right' : 'bottom',
					targetPosition: options.direction === 'LR' ? 'left' : 'top'
				};
			}),
			edges
		};
	}

	let data = $state<{ etymology: { lang?: string; words?: string[] }[] }>({});
	const addWord = async (newWord: string) => {
		const rawData = await fetch(`/query?term=${newWord}`);
		data = await rawData.json();

		[{lang: 'English', words: [newWord]}, ...data.etymology].forEach((val, i, arr) => {
			if (!val.words) return;
			val.words.forEach((word) => {
				let index = nodes.findIndex((x) => x.id === word);
				if (index === -1) {
					index = nodes.length;
					nodes.push({
						id: `${val.lang}-${word}`,
						position: { x: 0, y: 0 },
						data: { label: word, tooltip: val.lang },
						type: 'wordNode'
					});
				}
			if (i !== 0) {
				const prevWords = arr[i - 1].words;
				const prevLang = arr[i - 1].lang;
				if (!prevWords) return;
				prevWords.forEach((prevWord) => {
					edges.push({
						id: `e-${prevLang}-${prevWord}=${val.lang}-${word}`,
						source: `${val.lang}-${word}`,
						target: `${prevLang}-${prevWord}`,
					});
				});
			}
			});

		});

		const layouted = getLayoutedElements(nodes, edges, { direction: 'TB' });
		nodes = [...layouted.nodes];
		edges = [...layouted.edges];
	};

	$inspect(data);
	$inspect(nodes);
</script>

<div class="w-screen h-screen">
	<SvelteFlow bind:nodes bind:edges fitView nodeTypes={{wordNode: WordNode}}>
		<Controls />
		<Background variant={BackgroundVariant.Dots} />
	</SvelteFlow>

	<div
		class="bg-blue-500/25 p-2 rounded-lg absolute top-5 ml-auto mr-auto right-0 left-0 flex justify-between w-1/2 gap-2"
	>
		<input class="bg-white rounded-md w-full" bind:value={newWord} />
		<button
			class="bg-blue-500 p-2 rounded-md"
			onclick={() => {
				addWord(newWord);
				newWord = '';
			}}>Add word</button
		>
	</div>
</div>
