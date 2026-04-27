<template>
  <div class="app">
    <Editor v-model="state" />
  </div>
</template>

<script setup>
import { provide, ref } from "vue";
import data from "./data.json";
import Editor from "./packages/editor";
import { reg as comp } from "./utils/editor-config";

const state = ref(data);
provide("comp", comp); // 组件 key 列表区
</script>

<style lang="scss">
.app {
  position: fixed; // 固定定位，相对于浏览器，滚动页面也不动
  top: 20px;
  left: 20px;
  right: 20px;
  bottom: 20px;
}
</style>
