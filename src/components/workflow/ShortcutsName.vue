<template>
  <div class="shortcuts-container">
    <span v-for="(key, index) in keys" :key="index" class="shortcut-key">
      {{ formatKey(key) }}
      <span v-if="index < keys.length - 1" class="plus">+</span>
    </span>
  </div>
</template>

<script setup lang="ts">
interface Props {
  keys: string[]
}

defineProps<Props>()

const formatKey = (key: string): string => {
  const keyMap: Record<string, string> = {
    'ctrl': '⌃',
    'alt': '⌥',
    'shift': '⇧',
    'cmd': '⌘',
    'meta': '⌘',
  }
  return keyMap[key.toLowerCase()] || key.toUpperCase()
}
</script>

<style scoped>
.shortcuts-container {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  color: #9ca3af;
}

.shortcut-key {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px 4px;
  background: #f3f4f6;
  border-radius: 3px;
  font-family: monospace;
}

.plus {
  margin: 0 2px;
  color: #9ca3af;
}
</style>