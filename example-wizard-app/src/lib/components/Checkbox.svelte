<script lang="ts">
  import './Checkbox.scss';
  import type { CheckboxProps } from './CheckboxProps.ts';

  let { field, checked = $bindable(false), error = '' }: CheckboxProps = $props();
</script>

<div class="form-field" class:has-error={!!error}>
  <label for={field.name}>{field.label}</label>
  <input
    type="checkbox"
    id={field.name}
    bind:checked
  />
  {#if error}
    <span class="field-error">{error}</span>
  {/if}
</div>
