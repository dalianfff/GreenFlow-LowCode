import { ElButton, ElInput, ElTable, ElTableColumn, ElTag } from "element-plus";
import { computed, defineComponent, ref } from "vue";
import { $tableDialog } from "./tableDialog";

export default defineComponent({
  props: {
    options: { type: Array },
    modelValue: { type: Array },
  },
  // * props:{options:[{"111","111"},{"222","222"}]}
  // * modelValue:  [{label:"111",value:"111"},{"222","222"}]
  emits: ["update:modelValue"],
  setup: (props, ctx) => {
    const opData = computed({
      get() {
        return props.modelValue || [];
      },
      set(newValue) {
        ctx.emit("update:modelValue", JSON.parse(JSON.stringify(newValue)));
      },
    });
    const add = () => {
      $tableDialog({
        opData: opData.value,
        options: props.options,
        onConfirm(value) {
          opData.value = value;
        },
      });
    };
    return () => {
      return (
        <div>
          {/* 没有数据，显示添加按钮 */}
          {(!opData.value || opData.value.length == 0) && (
            <ElButton onClick={add}>添加</ElButton>
          )}
          {(opData.value || []).map((item) => (
            <ElTag onClick={add}>{item.label}</ElTag>
          ))}
        </div>
      );
    };
  },
});
