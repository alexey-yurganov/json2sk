<script lang="ts">
  import Wizard from '$lib/components/Wizard.svelte';
  import { submitWizard } from '$lib/api/client';
  import './+page.scss';

  let { data } = $props();

  async function handleSubmitWizard(formData: Record<string, unknown>) {
    const res = await submitWizard(formData as any);
    return res;
  }
</script>

<div class="page">
  <Wizard steps={[{"title":"Personal Info","fields":[{"type":"text","name":"name","label":"Name","required":true},{"type":"text","name":"surname","label":"Surname","required":true},{"type":"select","name":"city","label":"City","required":true,"options":[{"label":"Moscow","value":"Moscow"},{"label":"Saint Petersburg","value":"Saint Petersburg"},{"label":"Novosibirsk","value":"Novosibirsk"},{"label":"Yekaterinburg","value":"Yekaterinburg"},{"label":"Kazan","value":"Kazan"},{"label":"Nizhny Novgorod","value":"Nizhny Novgorod"},{"label":"Chelyabinsk","value":"Chelyabinsk"},{"label":"Samara","value":"Samara"},{"label":"Omsk","value":"Omsk"},{"label":"Rostov-on-Don","value":"Rostov-on-Don"},{"label":"Ufa","value":"Ufa"},{"label":"Krasnoyarsk","value":"Krasnoyarsk"},{"label":"Voronezh","value":"Voronezh"},{"label":"Perm","value":"Perm"},{"label":"Volgograd","value":"Volgograd"}]}]},{"title":"Details","fields":[{"type":"number","name":"age","label":"Age","required":true},{"type":"textarea","name":"hobbies","label":"Hobbies","placeholder":"Tell us about your hobbies..."}]},{"title":"Contact","fields":[{"type":"email","name":"email","label":"Email","required":true},{"type":"text","name":"phone","label":"Phone"},{"type":"text","name":"address","label":"Address"}]}]} onSubmit={handleSubmitWizard} />
</div>