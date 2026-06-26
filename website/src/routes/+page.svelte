<script lang="ts">
	import { Controls, type Edge, SvelteFlow, type Node, Background, BackgroundVariant } from '@xyflow/svelte';
	import { onMount } from 'svelte';
	import dagre from '@dagrejs/dagre';
	import '@xyflow/svelte/dist/style.css';

	const connections = $state([] as { source: string; target: string }[]);
	let newWord = $state('');

	let nodes = $state.raw<Node[]>([]);

	let edges = $state.raw<Edge[]>([]);

	function getLayoutedElements(nodes, edges, options) {
		const g = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
		g.setGraph({ rankdir: options.direction, nodesep: 100, marginx: 100, marginy: 100 });

		edges.forEach((edge) => g.setEdge(edge.source, edge.target));
		nodes.forEach((node) =>
			g.setNode(node.id, {
				...node,
				width: node.measured?.width ?? 0,
				height: node.measured?.height ?? 0
			})
		);

		dagre.layout(g);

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

	let data: { source: string; target: string; word_family: string }[] = $state([]);
	const addWord = async (word) => {
		const rawData = await fetch(`/query?term=${word}`);
		data = await rawData.json();
		data.forEach((val) => {
			let source = nodes.findIndex((x) => x.data.label === val.source);
			let target = nodes.findIndex((x) => x.data.label === val.target);

			if (source === -1) {
				source = nodes.length;
				nodes = [
					...nodes,
					{ id: nodes.length.toString(), position: { x: 0, y: 0 }, data: { label: val.source } }
				];
			}
			if (target === -1) {
				target = nodes.length;
				nodes = [
					...nodes,
					{ id: nodes.length.toString(), position: { x: 0, y: 0 }, data: { label: val.target } }
				];
			}

			edges.push({
				id: `e${source}-${target}`,
				source: source.toString(),
				target: target.toString()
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
	<!-- <Svelvet>
	{#each nodes as node, i}
		<Node editable={false} inputs={1} outputs={1} TD label={node.label} id={node.label} let:connect useDefaults>
		</Node>
	{/each}
</Svelvet> -->

	<SvelteFlow bind:nodes bind:edges fitView>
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
