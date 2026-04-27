import { ref } from "vue";
import { mitts } from "./mitt";

// 拖拽到画布上
export function useMenuDragger(data, contentRef) {
  // 拖拽
  let currentComponent = ref(null);

  const dragenter = (e) => {
    e.dataTransfer.dropEffect = "move";
  };
  const dragover = (e) => {
    e.preventDefault();
  };
  const dragleave = (e) => {
    e.dataTransfer.dropEffect = "none";
  };
  //鼠标松开放下
  const drop = (e) => {
    data.value = {
      ...data.value,
      blocks: [
        ...data.value.blocks,
        {
          top: e.offsetY,
          left: e.offsetX,
          zIndex: 1,
          key: currentComponent.value.key,
          alignCenter: true, // 松手时可以居中
          props: {},
          model: {},
          image: { src: "https://s3.bmp.ovh/2026/04/14/KHhHSbZL.png" },
        },
      ],
    };
    currentComponent.value = null;
  };

  const dragstart = (e, component) => {
    contentRef.value.addEventListener("dragenter", dragenter); //鼠标拖进来
    contentRef.value.addEventListener("dragover", dragover); //鼠标在区域内拖动
    contentRef.value.addEventListener("dragleave", dragleave); //鼠标拖出去
    contentRef.value.addEventListener("drop", drop); //鼠标松开放下
    currentComponent.value = component;
    mitts.emit("start");
  };

  // 鼠标松开时
  const ondragend = () => {
    contentRef.value.removeEventListener("dragenter", dragenter);
    contentRef.value.removeEventListener("dragover", dragover);
    contentRef.value.removeEventListener("dragleave", dragleave);
    contentRef.value.removeEventListener("drop", drop);
    mitts.emit("end");
  };

  return {
    dragstart,
    ondragend,
  };
}
