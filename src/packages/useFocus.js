import { computed, ref } from "vue";

//点击画布内的原件
export function useFocus(data, callback, previewRef) {
  // 最后选中的
  const selectIndex = ref(-1);
  const lastSelectBlock = computed(() => data.value.blocks[selectIndex.value]);
  // 清空选中样式
  const clearBlockStyle = () => {
    if (previewRef.value) return;
    data.value.blocks.forEach((block) => (block.focus = false));
    selectIndex.value = -1;
  };
  //选中的数据
  const fouceData = computed(() => {
    let fouce = [];
    let unfouce = [];
    data.value.blocks.forEach((block) =>
      (block.focus ? fouce : unfouce).push(block),
    );
    return {
      fouce,
      unfouce,
    };
  });
  //点击画布内的原件
  const blockMousedown = (e, block, index) => {
    if (previewRef.value) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.shiftKey) {
      if (fouceData.value.fouce.length <= 1) {
        block.focus = true;
      } else {
        block.focus = !block.focus;
      }
    } else {
      if (!block.focus) {
        clearBlockStyle();
        block.focus = true;
      }
    }
    selectIndex.value = index;
    callback(e);
  };
  return {
    clearBlockStyle,
    blockMousedown,
    fouceData,
    lastSelectBlock,
  };
}
