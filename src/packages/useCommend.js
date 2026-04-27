import { onUnmounted } from "vue";
import { mitts } from "./mitt";

export function useCommend(data) {
  let currrent = -1; // * 当前命令的索引
  let queue = []; // * 所有的操作命令
  // 撤销
  const undo = () => {
    if (currrent == -1) return;
    const item = queue[currrent].undo1;
    item && item();
    currrent--;
  };
  // 重做
  const redo = () => {
    const item = queue[currrent + 1];
    if (item) {
      const { redo1 } = item;
      redo1 && redo1();
      currrent++;
    }
  };

  // 点击操作后，添加命令到queue
  let befor = null;
  // 操作前
  const start = () => {
    befor = JSON.parse(JSON.stringify(data.value));
  };
  // 操作后
  const end = () => {
    let befor1 = JSON.parse(JSON.stringify(befor));
    let after = JSON.parse(JSON.stringify(data.value));
    const undo1 = () => {
      data.value = befor1;
    };
    const redo1 = () => {
      data.value = after;
    };

    // *添加前有撤销
    if (queue.length > 0) {
      queue = queue.slice(0, currrent + 1);
    }
    // *添加至操作 数组中
    queue.push({ undo1, redo1 });
    currrent++;
  };

  mitts.on("start", start);
  mitts.on("end", end);

  // 快捷键 ctrl+z(90) 撤销    ctrl+y(89) 重做
  const onKeydown = (e) => {
    const { ctrlKey, keyCode } = e;
    if (ctrlKey) {
      if (keyCode == 90) {
        undo();
      } else if (keyCode == 89) {
        redo();
      }
    }
  };

  window.addEventListener("keydown", onKeydown);

  onUnmounted(() => {
    mitts.off("start", start);
    mitts.off("end", end);
    window.removeEventListener("keydown", onKeydown);
  });

  return {
    undo,
    redo,
  };
}

// export function useCommend(data) {
//   const state = {
//     current: -1, // * 前进后退指针
//     queue: [], // * 所有的操作命令
//     commends: {}, // * 命令和功能的印射表
//     commendArray: [], // *所有命令
//     destroyArray: [], //* 销毁数组
//   };

//   const register = (command) => {
//     state.commendArray.push(command);
//     //  * 名字对应执行函数
//     state.commends[command.name] = () => {
//       const { redo, undo } = command.execute();
//       redo && redo();

//       // 需要放到队列中
//       if (!command.pushQueue) return;
//       // * 在插入中返回，删除前面的 1-2-3-回-回-4 => 1-4
//       if (state.queue.length > 0) {
//         state.queue = state.queue.slice(0, state.current + 1);
//       }

//       state.queue.push({ redo, undo });
//       state.current++;
//     };
//   };

//   // 撤销
//   register({
//     name: "undo",
//     keyboard: "ctrl+y",
//     execute: () => {
//       return {
//         redo: () => {
//           if (state.current == -1) return;
//           let item = state.queue[state.current];
//           if (item) {
//             item.undo && item.undo();
//             state.current--;
//             console.log(state.current);
//           }
//         },
//       };
//     },
//   });
//   // 重做
//   register({
//     name: "redo",
//     keyboard: "ctrl+z",
//     execute: () => {
//       return {
//         redo: () => {
//           let item = state.queue[state.current + 1];
//           if (item) {
//             item.redo && item.redo();
//             state.current++;
//             console.log(state.current);
//           }
//         },
//       };
//     },
//   });
//   // 拖拽，存储每一步对应的向前，向后状态
//   register({
//     name: "drag",
//     pushQueue: true,
//     // 一开始就启动
//     init() {
//       this.before = null;
//       const start = () =>
//         (this.before = JSON.parse(JSON.stringify(data.value.blocks)));
//       const end = () => state.commends["drag"]();
//       mitts.on("start", start);
//       mitts.on("end", end);
//       // *返回一个销毁函数
//       return () => {
//         mitts.off("start", start);
//         mitts.off("end", end);
//       };
//     },
//     execute() {
//       let before = JSON.parse(JSON.stringify(this.before));
//       let after = JSON.parse(JSON.stringify(data.value.blocks));
//       return {
//         redo: () => {
//           data.value = { ...data.value, blocks: after };
//         },
//         undo: () => {
//           // * 向前，撤销
//           data.value = { ...data.value, blocks: before };
//         },
//       };
//     },
//   });
//   // 键盘监听
//   const KeyvoardEvent = (() => {
//     const keyCodes = {
//       90: "z",
//       89: "y",
//     };
//     const onKeydown = (e) => {
//       const { ctrlKey, keyCode } = e;
//       let keyString = [];
//       if (ctrlKey) keyString.push("ctrl");
//       keyString.push(keyCodes[keyCode]);
//       keyString = keyString.join("+");

//       state.commendArray.forEach(({ keyboard, name }) => {
//         if (!keyboard) return;
//         if (keyboard === keyString) {
//           state.commends[name]();
//           e.preventDefault();
//         }
//       });
//     };
//     // 初始化事件
//     const init = () => {
//       window.addEventListener("keydown", onKeydown);
//       return () => {
//         window.removeEventListener("keydown", onKeydown);
//       };
//     };
//     return init;
//   })();

//   (() => {
//     // 监听键盘
//     state.destroyArray.push(KeyvoardEvent());
//     state.commendArray.forEach((commend) => {
//       if (commend.init) {
//         state.destroyArray.push(commend.init());
//       }
//     });
//   })();
//   onUnmounted(() => {
//     state.destroyArray.forEach((fn) => fn && fn());
//   });
//   return state;
// }
