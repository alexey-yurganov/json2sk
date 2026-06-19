<script lang="ts">
  import FormTemplate from './FormTemplate.svelte';
  import type { FormProps } from './FormProps.ts';

  let { fields, onSubmit, initialData = {} }: FormProps = $props();

  function initFormData() {
    const data: Record<string, unknown> = {};
    for (const f of fields) {
      data[f.name] = f.type === 'checkbox' ? false : '';
    }
    return { ...data, ...initialData };
  }
  let formData = $state(initFormData());
  let errors = $state<Record<string, string>>({});
  let submitting = $state(false);

  $effect(() => {
    if (errors._form) {
      JSON.stringify(formData);
      errors._form = '';
    }
  });

  async function handleSubmit(e: Event) {
    e.preventDefault();
    submitting = true;
    errors = {};
    try {
      await onSubmit(formData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      errors = { _form: msg };
    } finally {
      submitting = false;
    }
  }
</script>

<FormTemplate
  {fields}
  {formData}
  {errors}
  {submitting}
  onsubmit={handleSubmit}
/>
