<script lang="ts">
  import './Table.scss';
  import type { TableTemplateProps } from './TableTemplateProps.ts';

  let { columns, items, loading, emptyMessage, sortField, sortDir, toggleSort, searchQuery }: TableTemplateProps = $props();
</script>

<div class="table-container">
  <input
    type="text"
    class="table-search"
    placeholder="Search..."
    bind:value={searchQuery}
  />
  {#if loading}
    <div class="table-loading">Loading...</div>
  {:else if items.length === 0}
    <div class="table-empty">{emptyMessage}</div>
  {:else}
    <table class="table">
      <thead>
        <tr>
          {#each columns as col}
            <th
              class:sortable={col.sortable}
              class:sorted={sortField === col.field}
              onclick={col.sortable ? () => toggleSort(col.field) : undefined}
            >
              {col.header}
              {#if sortField === col.field}
                <span class="sort-icon">{sortDir === 'asc' ? '\u2191' : '\u2193'}</span>
              {/if}
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each items as item}
          <tr>
            {#each columns as col}
              <td>{item[col.field] as string ?? ''}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
</div>
