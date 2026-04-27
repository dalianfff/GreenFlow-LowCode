import { ElDialog, ElInput, ElButton } from "element-plus";
import { createVNode, defineComponent, reactive, ref, render } from "vue";
import { mitts } from "../packages/mitt";

const DialogComp = defineComponent({
  props: {
    option: { type: Object },
  },
  setup(props, { expose }) {
    const state = reactive({
      option: props.option || {},
      isShow: false,
    });
    const inputRef = ref(props.option.content);
    // * 暴露方法
    expose({
      showDialog(option) {
        state.isShow = true;
        state.option = option;
        inputRef.value = option.content;
      },
    });
    // * 取消 和 确定
    const handleCancel = () => {
      state.isShow = false;
    };
    const handleConfirm = () => {
      props.option.onConfirm && props.option.onConfirm(inputRef.value);
      state.isShow = false;
    };

    return () => (
      <ElDialog v-model={state.isShow} title={state.option?.title}>
        {{
          default: () => (
            <ElInput
              type="textarea"
              v-model={inputRef.value}
              rows={10}
            ></ElInput>
          ),
          footer: () =>
            state.option?.footer && (
              <div>
                <ElButton onClick={handleCancel}>取消</ElButton>
                <ElButton type="primary" onClick={handleConfirm}>
                  确定
                </ElButton>
              </div>
            ),
        }}
      </ElDialog>
    );
  },
});

let vm;
export function $dialog(option) {
  if (!vm) {
    let el = document.createElement("div");
    vm = createVNode(DialogComp, { option });
    render(vm, el);
    document.body.appendChild(el);
  }
  let { showDialog } = vm.component.exposed;
  showDialog(option);
}
