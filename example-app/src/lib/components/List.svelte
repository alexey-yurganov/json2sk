<script lang="ts">
  import './List.scss';
  import type { ListProps } from './ListProps.ts';

  let { items = [], loading = false, emptyMessage = 'No items found.', itemClickPage }: ListProps = $props();

  function itemLabel(item: unknown): string {
    const record = item as Record<string, unknown>;
    return (record.body as string) ?? (record.name as string) ?? (record.title as string) ?? JSON.stringify(item);
  }

  function itemHref(item: unknown): string {
    const id = (item as Record<string, unknown>).id;
    return itemClickPage!.replace(':id', String(id));
  }
</script>

<div class="list-container">
  {#if loading}
    <div class="list-loading">Loading...</div>
  {:else if items.length === 0}
    <div class="list-empty">{emptyMessage}</div>
  {:else}
    <ul class="list-items">
      {#each items as item}
        <li class="list-item">
          {#if itemClickPage}
            <a href={itemHref(item)}>{itemLabel(item)}</a>
          {:else}
            <span>{itemLabel(item)}</span>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>
