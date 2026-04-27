// 组件 列表区
// key 对应的映射关系

import { ElButton, ElImage, ElInput, ElOption, ElSelect } from "element-plus";

function createEditorConfig() {
  const componentList = []; // 左边框
  const componentMap = {}; //中间拖拽框

  return {
    componentList,
    componentMap,
    registor: (comp) => {
      componentList.push(comp);
      componentMap[comp.key] = comp;
    },
  };
}

export let reg = createEditorConfig();

reg.registor({
  label: "文本",
  preview: () => "预览文本",
  render: ({ props }) => (
    <span style={{ color: props.color, fontSize: props.size }}>
      {props.text || "渲染文本"}
    </span>
  ),
  key: "text",
  props: {
    text: { label: "文本内容", type: "input" },
    color: { label: "字体颜色", type: "color" },
    size: {
      label: "字体大小",
      type: "select",
      options: [
        { label: "14px", value: "14px" },
        { label: "20px", value: "20px" },
        { label: "24px", value: "24px" },
      ],
    },
  },
});
reg.registor({
  label: "按钮",
  resize: {
    width: true,
    height: true,
  },
  preview: () => <ElButton>预览按钮</ElButton>,
  render: ({ props, size }) => (
    <ElButton
      type={props.type}
      size={props.size}
      style={{
        height: size.height + "px",
        width: size.width + "px",
        transition: "none !important",
        transform: "none !important",
      }}
    >
      {props.text || "渲染按钮"}
    </ElButton>
  ),
  key: "button",
  props: {
    text: { label: "按钮内容", type: "input" },
    type: {
      label: "按钮类型",
      type: "select",
      options: [
        { label: "基础", value: "primary" },
        { label: "成功", value: "success" },
        { label: "警告", value: "warning" },
        { label: "危险", value: "danger" },
        { label: "文本", value: "info" },
      ],
    },
    size: {
      label: "按钮尺寸",
      type: "select",
      options: [
        { label: "默认", value: "" },
        { label: "中等", value: "medium" },
        { label: "小", value: "small" },
        { label: "极小", value: "mini" },
      ],
    },
  },
});
reg.registor({
  label: "输入框",
  resize: {
    width: true,
  },
  preview: () => <ElInput placeholder="预览输入框"></ElInput>,
  render: ({ model, size }) => (
    <ElInput
      placeholder="渲染输入框"
      modelValue={model["label1-model"]}
      onUpdate:modelValue={(v) => model["label1-updata"](v)}
      style={{ height: size.height + "px", width: size.width + "px" }}
    ></ElInput>
  ),
  key: "input",
  model: {
    label1: "绑定字段",
  },
});

reg.registor({
  label: "图片",
  resize: {
    width: true,
    height: true,
  },
  preview: () => (
    <ElImage
      style={{ width: "100px", height: "100px" }}
      src="https://s3.bmp.ovh/2026/04/14/KHhHSbZL.png"
      fit="fit"
    />
  ),
  render: ({ image, size }) => (
    <ElImage
      style={{
        height: (size.height || 100) + "px",
        width: (size.width || 100) + "px",
      }}
      src={image || "https://s3.bmp.ovh/2026/04/14/KHhHSbZL.png"}
      fit="fit"
    />
  ),
  key: "image",
  image: {
    src: "图片路径",
  },
});

reg.registor({
  label: "下拉框",
  preview: () => (
    <ElSelect placeholder={"预览下拉框"} style={{ width: "200px" }}></ElSelect>
  ),
  render: ({ props, model }) => (
    <ElSelect
      placeholder={"渲染下拉框"}
      style={{ width: "200px" }}
      modelValue={model["label1-model"]}
      onUpdate:modelValue={(v) => model["label1-updata"](v)}
    >
      {(props.options || []).map((opt, ind) => {
        return (
          <ElOption key={ind} label={opt.label} value={opt.value}></ElOption>
        );
      })}
    </ElSelect>
  ),
  key: "select",
  props: {
    options: {
      label: "下拉选项",
      type: "table",
      options: [
        { label: "显示值", filed: "label" },
        { label: "绑定值", filed: "value" },
      ],
    },
  },
  model: {
    label1: "绑定字段",
  },
});
