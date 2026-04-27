import { defineComponent } from "vue";

export default defineComponent({
  props: {
    block: { type: Object },
    component: { type: Object },
  },
  setup(props) {
    let { width, height } = props.component.resize || {};
    let data = {};

    const onmousemove1 = (e) => {
      let { clientX, clientY } = e;
      let {
        startX,
        startY,
        startWidth,
        startHeight,
        dir,
        startLeft,
        startTop,
      } = data;

      if (dir.key === 1) {
        // *上下不动
        clientY = startY;
      }
      if (dir.key === 2) {
        // *左右不动
        clientX = startX;
      }

      let druX = clientX - startX;
      let druY = clientY - startY;

      if (dir.left === true) {
        druX = -druX;
        props.block.left = startLeft - druX;
      }
      if (dir.top === true) {
        druY = -druY;
        props.block.top = startTop - druY;
      }

      let width = startWidth + druX;
      let height = startHeight + druY;
      props.block.width = width;
      props.block.height = height;
      props.block.hasResize = true;
    };
    const mouseup1 = () => {
      document.body.removeEventListener("mousemove", onmousemove1);
      document.body.removeEventListener("mouseup", mouseup1);
    };
    const omMousedown = (e, dir) => {
      e.stopPropagation();
      data = {
        startX: e.clientX,
        startY: e.clientY,
        startWidth: props.block.width,
        startHeight: props.block.height,
        startLeft: props.block.left,
        startTop: props.block.top,
        dir,
      };
      document.body.addEventListener("mousemove", onmousemove1);
      document.body.addEventListener("mouseup", mouseup1);
    };
    return () => (
      <>
        {width && (
          <>
            <div
              class="block-resize block-resize-left"
              onMousedown={(e) =>
                omMousedown(e, { left: true, top: false, key: 1 })
              }
            ></div>
            <div
              class="block-resize block-resize-right"
              onMousedown={(e) =>
                omMousedown(e, { left: false, top: false, key: 1 })
              }
            ></div>
          </>
        )}
        {height && (
          <>
            <div
              class="block-resize block-resize-top"
              onMousedown={(e) =>
                omMousedown(e, { left: false, top: true, key: 2 })
              }
            ></div>
            <div
              class="block-resize block-resize-bottom"
              onMousedown={(e) =>
                omMousedown(e, { left: false, top: false, key: 2 })
              }
            ></div>
          </>
        )}
        {width && height && (
          <>
            <div
              class="block-resize block-resize-top-left"
              onMousedown={(e) =>
                omMousedown(e, { left: true, top: true, key: 3 })
              }
            ></div>
            <div
              class="block-resize block-resize-top-right"
              onMousedown={(e) =>
                omMousedown(e, { left: false, top: true, key: 3 })
              }
            ></div>
            <div
              class="block-resize block-resize-bottom-left"
              onMousedown={(e) =>
                omMousedown(e, { left: true, top: false, key: 3 })
              }
            ></div>
            <div
              class="block-resize block-resize-bottom-right"
              onMousedown={(e) =>
                omMousedown(e, { left: false, top: false, key: 3 })
              }
            ></div>
          </>
        )}
      </>
    );
  },
});
