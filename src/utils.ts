import ReactObj from './ReactObj';

/**
 * 单向绑定：将传入对象的 value 属性与当前 ReactObj 绑定
 * 当 ReactObj 的值发生变化时，传入对象的 value 也会更新
 * 
 * @param reactObj 要绑定的 ReactObj 实例
 * @param target 具有 value 属性的对象
 * @returns 解绑函数，调用后可取消绑定
 * 
 * @example
 * ```ts
 * const item = new ReactObj<string>("初始值");
 * const target = { value: "some value" };
 * 
 * const unbind = bind(item, target);
 * 
 * item.value = "新值"; // target.value 也会被更新为 "新值"
 * 
 * unbind(); // 解除绑定
 * item.value = "另一个值"; // target.value 不会被更新
 * ```
 */
export function bind<T>(reactObj: ReactObj<T>, target: { value: T }): () => void {
  const handleChange = (newValue: T) => {
    target.value = newValue;
  };

  reactObj.on('change', handleChange);

  // 创建解绑函数
  const unbind = () => {
    reactObj.off('change', handleChange);
  };

  return unbind;
}

/**
 * 双向绑定两个 ReactObj 实例
 * 当第一个 ReactObj 的值发生变化时，第二个 ReactObj 的值也会更新
 * 当第二个 ReactObj 的值发生变化时，第一个 ReactObj 的值也会更新
 * 
 * @param firstReactObj 第一个 ReactObj 实例
 * @param secondReactObj 第二个 ReactObj 实例
 * @returns 解绑函数，调用后可取消双向绑定
 * 
 * @example
 * ```ts
 * const item1 = new ReactObj<string>("初始值1");
 * const item2 = new ReactObj<string>("初始值2");
 * 
 * const unbindFn = bindReactObj(item1, item2);
 * 
 * item1.value = "新值1"; // item2.value 也会被更新为 "新值1"
 * item2.value = "新值2"; // item1.value 也会被更新为 "新值2"
 * 
 * unbindFn(); // 解除双向绑定
 * 
 * item1.value = "新值3"; // item2.value 不会被更新
 * item2.value = "新值4"; // item1.value 不会被更新
 * ```
 */
export function bindReactObj<T>(firstReactObj: ReactObj<T>, secondReactObj: ReactObj<T>): () => void {
  // 为防止循环同步创建标志
  let syncing = false;

  const handleFirstChange = (newValue: T) => {
    if (syncing) return; // 避免循环同步
    
    syncing = true;
    secondReactObj.value = newValue;
    syncing = false;
  };

  const handleSecondChange = (newValue: T) => {
    if (syncing) return; // 避免循环同步
    
    syncing = true;
    firstReactObj.value = newValue;
    syncing = false;
  };

  // 监听两个 ReactObj 的变化
  firstReactObj.on('change', handleFirstChange);
  secondReactObj.on('change', handleSecondChange);

  // 创建解绑函数
  const unbind = () => {
    firstReactObj.off('change', handleFirstChange);
    secondReactObj.off('change', handleSecondChange);
  };

  return unbind;
}