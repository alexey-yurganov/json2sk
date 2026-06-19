<script lang="ts">
  import './Detail.scss';
  import type { DetailProps, DetailField } from './DetailProps.ts';

  let { item, fields }: DetailProps = $props();

  function formatValue(item: Record<string, unknown>, field: DetailField): string {
    if (field.type === 'date') {
      return new Date(item[field.field] as string).toLocaleDateString();
    }
    return String(item[field.field] ?? '');
  }
</script>

<div class="detail-container">
  {#if !item}
    <div class="detail-empty">No item selected.</div>
  {:else}
    <dl class="detail-list">
      {#each fields as field}
        <div class="detail-item">
          <dt>{field.label}</dt>
          <dd>
            {#if field.type === 'image'}
              <img src={item[field.field] as string} alt={field.label} class="detail-image" />
            {:else}
              {formatValue(item, field)}
            {/if}
          </dd>
        </div>
      {/each}
    </dl>
  {/if}
</div>
