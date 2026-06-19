<script lang="ts">
  import './Modal.scss';
  import type { ModalProps } from './ModalProps.ts';

  let { show, title = '', onclose, children }: ModalProps = $props();

  function handleBackdropClick() {
    onclose?.();
  }

  function handleContentClick(e: Event) {
    e.stopPropagation();
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') onclose?.();
  }
</script>

{#if show}
  <div class="modal-backdrop" onclick={handleBackdropClick} onkeydown={handleKeydown} role="presentation">
    <div class="modal-content" onclick={handleContentClick} onkeydown={handleKeydown} role="dialog" tabindex="-1">
      <div class="modal-header">
        <h2 class="modal-title">{title}</h2>
        <button class="modal-close" onclick={onclose} aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        {#if children}
          {@render children()}
        {/if}
      </div>
    </div>
  </div>
{/if}
