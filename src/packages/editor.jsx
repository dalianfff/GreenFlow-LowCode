import { computed, defineComponent, inject, nextTick, ref } from "vue";
import "./editor.scss";
import EditorBlock from "./editor-block";
import { useMenuDragger } from "./useMenuDragger";
import { useFocus } from "./useFocus";
import { useBlockDragger } from "./useBlockDragger";
import { ElButton, ElImage } from "element-plus";

import undoIcon from "../image/撤销.png";
import redoIcon from "../image/重做-copy.png";
import intoIcon from "../image/导入.png";
import puttoIcon from "../image/导出.png";
import placeTopIcon from "../image/置顶.png";
import placeBottomIcon from "../image/基础_置底.png";
import delIcon from "../image/删除.png";
import yulanIcon from "../image/字体预览.png";
import bianjiIcon from "../image/编辑.png";
import closeIcon from "../image/关闭.png";
import { useCommend } from "./useCommend";
import { $dialog } from "../components/dialog";
import { mitts } from "./mitt";
import { $dropdown } from "../components/dropdown";
import EditorUperator from "./editor-operator";

export default defineComponent({
  props: {
    modelValue: { type: Object },
  },
  emits: ["update:modelValue"],
  setup(props, ctx) {
    // 预览
    const previewRef = ref(false); //* true为可以预览，false为不可以
    // 关闭
    const editorRef = ref(false);

    // 产生的对象
    const data = computed({
      get() {
        return props.modelValue;
      },
      set(newVal) {
        ctx.emit("update:modelValue", newVal);
      },
    });

    const contentStyle = computed(() => ({
      width: data.value.container.width + "px",
      height: data.value.container.height + "px",
    }));

    // 组件 key 列表区
    const comp = inject("comp");

    // 1. 拖拽到画布上
    const contentRef = ref(null);
    const { dragstart, ondragend } = useMenuDragger(data, contentRef);

    // 2. 点击画布内的原件
    const { clearBlockStyle, blockMousedown, fouceData, lastSelectBlock } =
      useFocus(
        data,
        (e) => {
          // 进行拖拽
          mousedown(e); // * 点下时
        },
        previewRef,
      );

    // 3. 画布内拖拽
    const { mousedown, markLine } = useBlockDragger(
      fouceData,
      lastSelectBlock,
      data,
    );

    // 菜单栏功能
    const { undo, redo } = useCommend(data);

    // 菜单栏
    const button = computed(() => [
      {
        label: "撤销",
        src: undoIcon,
        hander: () => undo(),
      },
      {
        label: "重做",
        src: redoIcon,
        hander: () => redo(),
      },
      {
        label: "导出",
        src: puttoIcon,
        hander: () => {
          $dialog({
            title: "导出json使用",
            content: JSON.stringify(data.value),
          });
        },
      },
      {
        label: "导入",
        src: intoIcon,
        hander: () => {
          $dialog({
            title: "导入JSON使用",
            content: "",
            footer: true,
            async onConfirm(text) {
              mitts.emit("start");
              data.value = JSON.parse(text);
              await nextTick(); // * 等data.value更新完后，再添加mitts
              mitts.emit("end");
            },
          });
        },
      },
      {
        label: "置顶",
        src: placeTopIcon,
        hander: async () => {
          mitts.emit("start");
          let { fouce, unfouce } = fouceData.value;
          let max1 = unfouce.reduce((prev, block) => {
            return Math.max(prev, block.zIndex);
          }, -Infinity);
          fouce.forEach((data) => (data.zIndex = max1 + 1));

          await nextTick(); // * 等data.value更新完后，再添加mitts
          mitts.emit("end");
        },
      },
      {
        label: "置地",
        src: placeBottomIcon,
        hander: async () => {
          mitts.emit("start");
          let { fouce, unfouce } = fouceData.value;
          let min1 = unfouce.reduce((prev, block) => {
            return Math.min(prev, block.zIndex);
          }, Infinity);

          if (min1 <= 0) {
            unfouce.forEach((data) => (data.zIndex += Math.abs(min1 - 1)));
            fouce.forEach((data) => (data.zIndex = 0));
          } else {
            fouce.forEach((data) => (data.zIndex = min1 - 1));
          }

          await nextTick(); // * 等data.value更新完后，再添加mitts
          mitts.emit("end");
        },
      },
      {
        label: "删除",
        src: delIcon,
        hander: async () => {
          mitts.emit("start");
          data.value.blocks = fouceData.value.unfouce;

          await nextTick();
          mitts.emit("end");
        },
      },
      {
        label: previewRef.value ? "编辑" : "预览",
        src: previewRef.value ? bianjiIcon : yulanIcon,
        hander: () => {
          previewRef.value = !previewRef.value;
          clearBlockStyle();
        },
      },
      {
        label: "关闭",
        src: closeIcon,
        hander: () => {
          editorRef.value = true;
          clearBlockStyle();
        },
      },
    ]);

    // 右键点击下拉菜单
    const onContextmenuBlock = (e, block, index) => {
      e.preventDefault();

      $dropdown({
        el: e.target, //* 以哪个元素为准，产生dropdown
        content: (
          <>
            <div
              class="dropdown-item"
              onClick={async () => {
                mitts.emit("start");
                data.value.blocks = fouceData.value.unfouce;

                await nextTick();
                mitts.emit("end");
              }}
            >
              <span>删除</span>
            </div>
            <div
              class="dropdown-item"
              onClick={async () => {
                mitts.emit("start");
                let { fouce, unfouce } = fouceData.value;
                let max1 = unfouce.reduce((prev, block) => {
                  return Math.max(prev, block.zIndex);
                }, -Infinity);
                fouce.forEach((data) => (data.zIndex = max1 + 1));

                await nextTick(); // * 等data.value更新完后，再添加mitts
                mitts.emit("end");
              }}
            >
              <span>置顶</span>
            </div>
            <div
              class="dropdown-item"
              onClick={async () => {
                mitts.emit("start");
                let { fouce, unfouce } = fouceData.value;
                let min1 = unfouce.reduce((prev, block) => {
                  return Math.min(prev, block.zIndex);
                }, Infinity);

                if (min1 <= 0) {
                  unfouce.forEach(
                    (data) => (data.zIndex += Math.abs(min1 - 1)),
                  );
                  fouce.forEach((data) => (data.zIndex = 0));
                } else {
                  fouce.forEach((data) => (data.zIndex = min1 - 1));
                }

                await nextTick(); // * 等data.value更新完后，再添加mitts
                mitts.emit("end");
              }}
            >
              <span>置地</span>
            </div>
            <div
              class="dropdown-item"
              onClick={() =>
                $dialog({
                  title: "查看json",
                  content: JSON.stringify(block),
                })
              }
            >
              <span>查看</span>
            </div>
            <div
              class="dropdown-item"
              onClick={() => {
                $dialog({
                  title: "导入JSON使用",
                  content: "",
                  footer: true,
                  async onConfirm(text) {
                    mitts.emit("start");

                    block = JSON.parse(text);
                    data.value.blocks[index] = block;
                    await nextTick();
                    mitts.emit("end");
                  },
                });
              }}
            >
              <span>导入</span>
            </div>
          </>
        ),
      });
    };

    return () =>
      editorRef.value ? (
        <>
          {/* 产生滚动条 */}
          <div class="editor-container-canvas">
            {/* 内容区 */}
            <div
              class="editor-container-canvas__content"
              style={contentStyle.value}
            >
              {data.value.blocks.map((block) => (
                <EditorBlock
                  class="editor-block-preview"
                  block={block}
                ></EditorBlock>
              ))}
            </div>
            <div>
              <ElButton
                type="primary"
                onClick={() => (editorRef.value = false)}
              >
                继续编辑
              </ElButton>
            </div>
          </div>
        </>
      ) : (
        <div class="editor">
          {/* 左侧 */}
          <div class="editor-left">
            {comp.componentList.map((component) => (
              <div
                class="editor-left-item"
                draggable
                onDragstart={(e) => dragstart(e, component)}
                onDragend={(e) => ondragend(e)}
              >
                <span class="editor-left-item-span">{component.label}</span>
                <span>{component.preview()}</span>
              </div>
            ))}
          </div>
          {/* 菜单栏 */}
          <div class="editor-top">
            {button.value.map((btn, ind) => {
              return (
                <div class="editor-top-button" onClick={btn.hander}>
                  <ElImage
                    style={{ width: "30px", height: "25px" }}
                    src={btn.src}
                    fit="cover"
                  />
                  <span>{btn.label}</span>
                </div>
              );
            })}
          </div>
          {/* 右侧 */}
          <div class="editor-right">
            <EditorUperator
              lastBlack={lastSelectBlock.value}
              data={data.value}
            ></EditorUperator>
          </div>
          <div class="editor-container">
            {/* 产生滚动条 */}
            <div class="editor-container-canvas">
              {/* 内容区 */}
              <div
                class="editor-container-canvas__content"
                style={contentStyle.value}
                ref={contentRef}
                onMousedown={clearBlockStyle}
              >
                {data.value.blocks.map((block, index) => (
                  <EditorBlock
                    class={`${block.focus ? "editor-block-focus" : ""} ${previewRef.value ? "editor-block-preview" : ""}`}
                    block={block}
                    data={data}
                    onMousedown={(e) => blockMousedown(e, block, index)}
                    onContextmenu={(e) => onContextmenuBlock(e, block, index)}
                  ></EditorBlock>
                ))}
                {markLine.startX !== null && (
                  <div
                    class="line-x"
                    style={{ top: markLine.startX + "px" }}
                  ></div>
                )}
                {markLine.startY !== null && (
                  <div
                    class="line-y"
                    style={{ left: markLine.startY + "px" }}
                  ></div>
                )}
              </div>
            </div>
          </div>
        </div>
      );
  },
});
