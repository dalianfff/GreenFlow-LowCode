import { reactive } from "vue";
import { mitts } from "./mitt";

// 画布内拖拽
export function useBlockDragger(fouceData, lastSelectBlock, data) {
  let dragStart = {
    startX: 0,
    startY: 0,
    dragging: false, //默认不是在拖拽
  };
  let markLine = reactive({
    startX: 0,
    startY: 0,
  });
  const mousedown = (e) => {
    const { width: BWidth, height: BHeight } = lastSelectBlock.value;
    dragStart = {
      startX: e.clientX, //每个点选中的位置
      startY: e.clientY,
      dragging: false,
      startLeft: lastSelectBlock.value.left, //b点拖拽前的位置
      startTop: lastSelectBlock.value.top,
      startPos: fouceData.value.fouce.map(({ top, left }) => ({ top, left })),
      lines: (() => {
        const unfouce = fouceData.value.unfouce;

        // 辅助线的位置
        let line = { x: [], y: [] };

        [
          ...unfouce,
          {
            top: 0,
            left: 0,
            width: data.value.container.width,
            height: data.value.container.height,
          },
        ].forEach((block) => {
          const {
            top: Atop,
            left: Aleft,
            width: Awidth,
            height: Aheight,
          } = block;
          // 辅助线
          line.x.push({ showTop: Atop, top: Atop });
          line.x.push({ showTop: Atop, top: Atop - BHeight });
          line.x.push({
            showTop: Atop + Aheight,
            top: Atop + Aheight - BHeight,
          });
          line.x.push({ showTop: Atop + Aheight, top: Atop + Aheight });
          line.x.push({
            showTop: Atop + Aheight / 2,
            top: Atop + Aheight / 2 - BHeight / 2,
          });

          line.y.push({ showLeft: Aleft, left: Aleft });
          line.y.push({ showLeft: Aleft, left: Aleft - BWidth });
          line.y.push({
            showLeft: Aleft + Awidth,
            left: Aleft + Awidth - BWidth,
          });
          line.y.push({ showLeft: Aleft + Awidth, left: Aleft + Awidth });
          line.y.push({
            showLeft: Aleft + Awidth / 2,
            left: Aleft + Awidth / 2 - BWidth / 2,
          });
        });
        return line;
      })(),
    };
    document.addEventListener("mousemove", mousemove); // 移动
    document.addEventListener("mouseup", mouseup); // 松开
  };
  const mousemove = (e) => {
    let moveX = e.clientX;
    let moveY = e.clientY;
    // 记录拖拽前位置
    if (!dragStart.dragging) {
      dragStart.dragging = true;
      mitts.emit("start");
    }
    // 有辅助线时
    let nowLeft = dragStart.startLeft + e.clientX - dragStart.startX;
    let nowTop = dragStart.startTop + e.clientY - dragStart.startY;

    let x1 = null;
    for (let i = 0; i < dragStart.lines.x.length; i++) {
      const { top: t, showTop: s } = dragStart.lines.x[i];
      if (Math.abs(nowTop - t) < 5) {
        x1 = s;
        moveY = t - dragStart.startTop + dragStart.startY;
        break;
      }
    }
    let y1 = null;
    for (let i = 0; i < dragStart.lines.y.length; i++) {
      const { left: l, showLeft: s } = dragStart.lines.y[i];
      if (Math.abs(nowLeft - l) < 5) {
        y1 = s;
        moveX = l - dragStart.startLeft + dragStart.startX;
        break;
      }
    }
    markLine.startX = x1;
    markLine.startY = y1;

    const dropX = moveX - dragStart.startX;
    const dropY = moveY - dragStart.startY;
    fouceData.value.fouce.forEach((foc, ind) => {
      foc.top = dragStart.startPos[ind].top + dropY;
      foc.left = dragStart.startPos[ind].left + dropX;
    });
  };
  const mouseup = () => {
    document.removeEventListener("mousemove", mousemove);
    document.removeEventListener("mouseup", mouseup);
    markLine.startX = null;
    markLine.startY = null;
    if (dragStart.dragging) {
      // * 只是点击不会触发
      mitts.emit("end");
    }
  };
  return {
    mousedown,
    markLine,
  };
}
