<script lang="ts">
	import { Tooltip, tooltip } from '@svelte-plugins/tooltips';
  import { Handle, Position, type NodeProps } from '@xyflow/svelte';
 
  let { id, data }: NodeProps = $props();
</script>
 
  <Tooltip content={data.tooltip} position="bottom">
<div class="svelte-flow__node-default">
  {data.label}
  <Handle type="target" position={Position.Top} />
  <Handle type="source" position={Position.Bottom} />
</div>
  </Tooltip>
