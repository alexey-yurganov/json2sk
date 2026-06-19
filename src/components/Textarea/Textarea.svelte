<script lang="ts">
  import './Textarea.scss';
  import type { TextareaProps } from './TextareaProps.ts';

  let { field, value = $bindable(''), error = '' }: TextareaProps = $props();
</script>

<div class="form-field" class:has-error={!!error}>
  <label for={field.name}>{field.label}</label>
  <textarea
    id={field.name}
    bind:value
    placeholder={field.placeholder}
    required={field.required}
  ></textarea>
  {#if error}
    <span class="field-error">{error}</span>
  {/if}
</div>
