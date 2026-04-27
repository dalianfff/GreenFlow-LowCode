import {
  ElForm,
  ElFormItem,
  ElButton,
  ElInputNumber,
  ElInput,
  ElColorPicker,
  ElSelect,
  ElOption,
  ElUpload,
} from "element-plus";
import { defineComponent, inject, nextTick, reactive, watch } from "vue";
import { mitts } from "./mitt";
import TableEditor from "../components/tableEditor";

export default defineComponent({
  props: {
    lastBlack: Object,
    data: Object,
    formdata: Object,
  },
  setup(props) {
    const { componentMap } = inject("comp");
    const state = reactive({
      editData: {},
    });
    // * 渲染的内容
    const reset = () => {
      if (!props.lastBlack) {
        state.editData = JSON.parse(JSON.stringify(props.data.container));
      } else {
        state.editData = JSON.parse(JSON.stringify(props.lastBlack));
      }
    };
    watch(() => props.lastBlack, reset, { immediate: true });
    const imageChange = (file, key) => {
      const src = URL.createObjectURL(file.raw);
      state.editData.image[key] = src;
    };

    return () => {
      let content = [];
      if (!props.lastBlack) {
        //  * 渲染首页
        content.push(
          <>
            <ElFormItem label="容器宽度">
              <ElInputNumber v-model={state.editData.width}></ElInputNumber>
            </ElFormItem>
            <ElFormItem label="容器高度">
              <ElInputNumber v-model={state.editData.height}></ElInputNumber>
            </ElFormItem>
          </>,
        );
      } else {
        // * 渲染其他页
        let comp = componentMap[props.lastBlack.key];
        if (comp && comp.props) {
          content.push(
            Object.entries(comp.props).map(([key, value]) => {
              return (
                <ElFormItem label={value.label}>
                  {{
                    input: () => (
                      <ElInput v-model={state.editData.props[key]}></ElInput>
                    ),
                    color: () => (
                      <ElColorPicker
                        v-model={state.editData.props[key]}
                      ></ElColorPicker>
                    ),
                    select: () => (
                      <ElSelect
                        modelValue={state.editData.props?.[key] ?? ""}
                        onUpdate:modelValue={(val) =>
                          (state.editData.props[key] = val)
                        }
                      >
                        {value.options.map((opt) => {
                          return (
                            <ElOption
                              value={opt.value}
                              label={opt.label}
                            ></ElOption>
                          );
                        })}
                      </ElSelect>
                    ),
                    table: () => (
                      <TableEditor
                        options={value.options}
                        v-model={state.editData.props[key]}
                      ></TableEditor>
                    ),
                  }[value.type]()}
                </ElFormItem>
              );
            }),
          );
        }
        if (comp && comp.model) {
          content.push(
            Object.entries(comp.model).map(([key, value]) => {
              return (
                <ElFormItem label={value}>
                  <ElInput v-model={state.editData.model[key]}></ElInput>
                </ElFormItem>
              );
            }),
          );
        }
        if (comp && comp.image) {
          content.push(
            Object.entries(comp.image).map(([key, value]) => {
              return (
                <ElFormItem label={value}>
                  <ElInput v-model={state.editData.image[key]}></ElInput>
                  <ElUpload
                    limit={1}
                    show-file-list={false}
                    http-request={() => {}}
                    onChange={(file) => imageChange(file, key)}
                  >
                    <ElButton>选择照片</ElButton>
                  </ElUpload>
                </ElFormItem>
              );
            }),
          );
        }
      }
      // * 点击应用
      const handleApply = async () => {
        mitts.emit("start");
        if (!props.lastBlack) {
          props.data.container = JSON.parse(JSON.stringify(state.editData));
        } else {
          let index = props.data.blocks.findIndex(
            (item) => item === props.lastBlack,
          );
          state.editData.top = props.data.blocks[index].top;
          state.editData.left = props.data.blocks[index].left;
          state.editData.zIndex = props.data.blocks[index].zIndex;
          props.data.blocks[index] = JSON.parse(JSON.stringify(state.editData));
        }

        await nextTick();
        mitts.emit("end");
      };
      return (
        <ElForm labelPosition="top" style={{ padding: "20px" }}>
          {content}
          <ElFormItem>
            <ElButton onClick={handleApply} type="primary">
              应用
            </ElButton>
            <ElButton onClick={reset}>重置</ElButton>
          </ElFormItem>
        </ElForm>
      );
    };
  },
});
