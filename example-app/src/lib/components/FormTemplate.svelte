<script lang="ts">
  import './Form.scss';
  import Textarea from './Textarea.svelte';
  import Select from './Select.svelte';
  import Checkbox from './Checkbox.svelte';
  import Input from './Input.svelte';
  import type { FormTemplateProps } from './FormTemplateProps.ts';

  let { fields, formData, errors, submitting, onsubmit }: FormTemplateProps = $props();
</script>

<form onsubmit={onsubmit}>
  {#if errors._form}
    <div class="form-error-banner">{errors._form}</div>
  {/if}
  {#each fields as field}
    {#if field.type === 'textarea'}
      <Textarea {field} bind:value={formData[field.name]} error={errors[field.name]} />
    {:else if field.type === 'select'}
      <Select {field} bind:value={formData[field.name]} error={errors[field.name]} />
    {:else if field.type === 'checkbox'}
      <Checkbox {field} bind:checked={formData[field.name]} error={errors[field.name]} />
    {:else}
      <Input {field} bind:value={formData[field.name]} error={errors[field.name]} />
    {/if}
  {/each}
  <button type="submit" disabled={submitting}>
    {submitting ? 'Submitting...' : 'Submit'}
  </button>
</form>
