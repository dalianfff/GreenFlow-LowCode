import {
  ElInput,
  ElButton,
  ElTable,
  ElTableColumn,
  ElDialog,
} from "element-plus";
import { createVNode, defineComponent, reactive, ref, render } from "vue";

const DialogComp1 = defineComponent({
  props: {
    opData: Array,
    options: Array,
  },
  setup(props, { expose }) {
    const state = reactive({
      options: props.options || [],
      isShow: false,
      opData: props.opData || [],
    });

    // * 暴露方法
    expose({
      showDialog(option) {
        state.isShow = true;
        state.options = option.options;
        state.opData = JSON.parse(JSON.stringify(option.opData));
        state.option = option;
      },
    });
    const add = () => {
      state.opData.push({ label: "", value: "" });
    };
    const handleCancel = () => {
      state.isShow = false;
    };
    const handleConfirm = () => {
      state.option.onConfirm(state.opData);
      state.isShow = false;
    };
    const handleDel = (index) => {
      state.opData.splice(index, 1);
    };
    return () => (
      <ElDialog v-model={state.isShow} title="下拉选项">
        {{
          default: () => (
            <div>
              <div>
                <ElButton onClick={add} type="primary">
                  添加
                </ElButton>
                <ElButton onClick={() => (state.opData = [])}>重置</ElButton>
              </div>
              <ElTable data={state.opData}>
                <ElTableColumn type="index"></ElTableColumn>
                {state.options.map((item) => {
                  return (
                    <ElTableColumn label={item.label}>
                      {{
                        // * row opData输入中的每行
                        default: ({ row }) => (
                          <ElInput v-model={row[item.filed]}></ElInput>
                        ),
                      }}
                    </ElTableColumn>
                  );
                })}
                <ElTableColumn label="操作">
                  {{
                    default: ({ $index }) => (
                      <ElButton type="danger" onClick={() => handleDel($index)}>
                        删除
                      </ElButton>
                    ),
                  }}
                </ElTableColumn>
              </ElTable>
            </div>
          ),
          footer: () => (
            <>
              <ElButton onClick={handleCancel}>取消</ElButton>
              <ElButton onClick={handleConfirm} type="primary">
                确定
              </ElButton>
            </>
          ),
        }}
      </ElDialog>
    );
  },
});

let vm;
export function $tableDialog(option) {
  if (!vm) {
    let el = document.createElement("div");
    vm = createVNode(DialogComp1, { option });
    render(vm, el);
    document.body.appendChild(el);
  }
  let { showDialog } = vm.component.exposed;
  showDialog(option);
}
