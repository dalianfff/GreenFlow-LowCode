import { computed, defineComponent, inject, onMounted, ref } from "vue";
import BlockResize from "../components/blockResize";

export default defineComponent({
  props: {
    block: {
      type: Object,
    },
    data: Object,
  },
  setup(props) {
    const blockStyle = computed(() => ({
      top: props.block.top + "px",
      left: props.block.left + "px",
      zIndex: props.block.zIndex,
    }));

    // 组件 key 列表区
    const comp = inject("comp");

    const blockRef = ref(null);
    onMounted(() => {
      if (props.block.alignCenter) {
        props.block.alignCenter = false;
        props.block.top -= blockRef.value.offsetHeight / 2;
        props.block.left -= blockRef.value.offsetWidth / 2;
      }
      props.block.width = blockRef.value.offsetWidth;
      props.block.height = blockRef.value.offsetHeight;
    });

    return () => {
      const component = comp.componentMap[props.block.key];

      // 实现render函数
      const renderComp = component.render({
        size: props.block.hasResize
          ? { width: props.block.width, height: props.block.height }
          : {},
        props: props.block.props || {},
        model: (() => {
          let model = {};
          Object.keys(component.model || {}).forEach((key) => {
            let val = props.block.model[key];
            model[key + "-model"] = val;
            model[key + "-updata"] = (v) => {
              props.block.model[key] = v;
            };
          });
          return model;
        })(),
        image: (() => {
          let image = "";
          Object.keys(component.image || {}).forEach((key) => {
            image = props.block.image[key];
          });
          return image;
        })(),
      });
      const { width, height } = component.resize || {};
      return (
        <div class="editor-block" style={blockStyle.value} ref={blockRef}>
          {renderComp}
          {/* 实现拖拽大小 */}
          {/* block-> 修改block的宽高， component-> 存放了是修改高度还是宽度 */}
          {props.block.focus && (width || height) && (
            <BlockResize
              block={props.block}
              component={component}
            ></BlockResize>
          )}
        </div>
      );
    };
  },
});
