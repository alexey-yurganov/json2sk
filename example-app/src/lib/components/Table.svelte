<script lang="ts">
  import TableTemplate from './TableTemplate.svelte';
  import type { TableProps } from './TableProps.ts';

  let { columns, items = [], loading = false, emptyMessage = 'No data found.' }: TableProps = $props();

  let sortField = $state('');
  let sortDir: 'asc' | 'desc' = $state('asc');
  let searchQuery = $bindable('');

  let sortedItems = $derived.by(() => {
    let result = [...items];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item =>
        Object.values(item).some(v => String(v).toLowerCase().includes(q))
      );
    }
    if (sortField) {
      result.sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  });

  function toggleSort(field: string) {
    if (sortField === field) {
      sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      sortField = field;
      sortDir = 'asc';
    }
  }
</script>

<TableTemplate {columns} items={sortedItems} {loading} {emptyMessage} {sortField} {sortDir} {toggleSort} bind:searchQuery />
