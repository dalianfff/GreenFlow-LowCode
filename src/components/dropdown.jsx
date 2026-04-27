import {
  computed,
  createVNode,
  defineComponent,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  render,
} from "vue";

const dropDownComp = defineComponent({
  props: {
    option: { type: Object },
  },
  setup(props, { expose }) {
    const state = reactive({
      option: props.option || {},
      isShow: false,
    });
    // * 暴露方法
    expose({
      showDialog(option) {
        state.isShow = true;
        state.option = option;
      },
    });

    // * position 偏移量样式
    const dropStyle = computed(() => ({
      left: state.option.el.getBoundingClientRect().left + "px",
      top:
        state.option.el.getBoundingClientRect().top +
        state.option.el.getBoundingClientRect().height +
        "px",
    }));

    // * 点击其他范围，下拉框消失
    const el = ref(null);
    const onMousedown = (e) => {
      if (!el.value.contains(e.target)) {
        state.isShow = false;
      }
    };
    onMounted(() => {
      // *当鼠标点下时触发
      document.body.addEventListener("mousedown", onMousedown, true);
    });
    onBeforeUnmount(() => {
      document.body.removeEventListener("mousedown", onMousedown);
    });

    return () => (
      <div
        class={["dropdown", state.isShow ? "dropdown-isShow" : ""]}
        v-if={state.isShow}
        style={dropStyle.value}
        ref={el}
        onClick={() => (state.isShow = false)}
      >
        {state.option.content}
      </div>
    );
  },
});

let vm;
export function $dropdown(option) {
  if (!vm) {
    let el = document.createElement("div");
    vm = createVNode(dropDownComp, { option });
    render(vm, el);
    document.body.appendChild(el);
  }
  let { showDialog } = vm.component.exposed;
  showDialog(option);
}
