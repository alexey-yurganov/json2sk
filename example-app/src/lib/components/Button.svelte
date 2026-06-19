<script lang="ts">
  import './Button.scss';
  import type { ButtonProps } from './ButtonProps.ts';

  let { label, onclick }: ButtonProps = $props();
  let loading = $state(false);

  async function handleClick() {
    loading = true;
    try {
      await onclick();
    } finally {
      loading = false;
    }
  }
</script>

<button onclick={handleClick} disabled={loading}>
  {loading ? 'Clearing...' : label}
</button>
