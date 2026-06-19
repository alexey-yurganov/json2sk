<script lang="ts">
  import './Select.scss';
  import type { SelectProps } from './SelectProps.ts';

  let { field, value = $bindable(''), error = '' }: SelectProps = $props();
</script>

<div class="form-field" class:has-error={!!error}>
  <label for={field.name}>{field.label}</label>
  <select
    id={field.name}
    bind:value
    required={field.required}
  >
    <option value="">Select...</option>
    {#each field.options ?? [] as option}
      <option value={option.value}>{option.label}</option>
    {/each}
  </select>
  {#if error}
    <span class="field-error">{error}</span>
  {/if}
</div>
