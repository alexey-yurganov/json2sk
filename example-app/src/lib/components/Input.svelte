<script lang="ts">
  import './Input.scss';
  import type { InputProps } from './InputProps.ts';

  let { field, value = $bindable(''), error = '' }: InputProps = $props();
</script>

<div class="form-field" class:has-error={!!error}>
  <label for={field.name}>{field.label}</label>
  <input
    type={field.type === 'number' ? 'number' : 'text'}
    id={field.name}
    bind:value
    placeholder={field.placeholder}
    required={field.required}
  />
  {#if error}
    <span class="field-error">{error}</span>
  {/if}
</div>
