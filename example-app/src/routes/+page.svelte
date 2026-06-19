<script lang="ts">
  import Form from '$lib/components/Form.svelte';
  import List from '$lib/components/List.svelte';
  import { createNote, getNotes } from '$lib/api/client';
  import './+page.scss';

  let { data } = $props();

  let notes = $state(data.notes);

  async function handleNote(formData: Record<string, unknown>) {
    await createNote({
    title: formData["title"] as any,
    body: formData["body"] as any,
    });
    notes = await getNotes();
  }
</script>

<div class="page">
  <Form fields={[{"type":"textarea","name":"body","placeholder":"Type your note here..."}]} onSubmit={handleNote} />
  <List items={notes} />
</div>