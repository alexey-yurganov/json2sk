export interface ModalProps {
  show: boolean;
  title?: string;
  onclose?: () => void;
  children?: import('svelte').Snippet;
}
