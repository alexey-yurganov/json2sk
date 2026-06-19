<script lang="ts">
  import './Wizard.scss';
  import Textarea from './Textarea.svelte';
  import Select from './Select.svelte';
  import Checkbox from './Checkbox.svelte';
  import Input from './Input.svelte';
  import Modal from './Modal.svelte';
  import type { WizardProps } from './WizardProps.ts';

  let { steps, onSubmit }: WizardProps = $props();

  function initFormData() {
    const data: Record<string, unknown> = {};
    for (const step of steps) {
      for (const f of step.fields) {
        data[f.name] = f.type === 'checkbox' ? false : '';
      }
    }
    return data;
  }

  let currentStep = $state(0);
  let formData = $state(initFormData());
  let errors = $state<Record<string, string>>({});
  let submitting = $state(false);
  let showModal = $state(false);
  let submittedData = $state<Record<string, unknown>>({});

  let totalSteps = $derived(steps.length);

  function validateCurrent() {
    const currentFields = steps[currentStep].fields;
    const newErrors: Record<string, string> = {};
    for (const f of currentFields) {
      if (f.required && !formData[f.name]) {
        newErrors[f.name] = 'This field is required';
      }
    }
    errors = newErrors;
    return Object.keys(newErrors).length === 0;
  }

  function nextStep() {
    if (validateCurrent() && currentStep < totalSteps - 1) {
      currentStep++;
    }
  }

  function prevStep() {
    errors = {};
    if (currentStep > 0) currentStep--;
  }

  async function handleSubmit() {
    if (!validateCurrent()) return;
    submitting = true;
    errors = {};
    try {
      await onSubmit(formData);
      submittedData = { ...formData };
      showModal = true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      errors = { _form: msg };
    } finally {
      submitting = false;
    }
  }

  function closeModal() {
    showModal = false;
  }
</script>

<div class="wizard">
  <div class="step-indicator">
    Step {currentStep + 1} of {totalSteps}
  </div>

  <h2 class="step-title">{steps[currentStep].title}</h2>

  <div class="wizard-fields">
    {#each steps[currentStep].fields as field}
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
  </div>

  {#if errors._form}
    <div class="wizard-error">{errors._form}</div>
  {/if}

  <div class="wizard-actions">
    {#if currentStep > 0}
      <button class="btn-back" onclick={prevStep}>Back</button>
    {/if}
    <span class="wizard-spacer"></span>
    {#if currentStep < totalSteps - 1}
      <button class="btn-next" onclick={nextStep}>Next</button>
    {:else}
      <button class="btn-submit" onclick={handleSubmit} disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit'}
      </button>
    {/if}
  </div>
</div>

<Modal show={showModal} title="Form Submitted" onclose={closeModal}>
  <div class="summary">
    <table class="summary-table">
      <tbody>
        {#each Object.entries(submittedData) as [key, value]}
          <tr>
            <td class="summary-key">{key}</td>
            <td class="summary-value">{String(value ?? '')}</td>
          </tr>
        {/each}
      </tbody>
    </table>
    <button class="btn-close-modal" onclick={closeModal}>Close</button>
  </div>
</Modal>
