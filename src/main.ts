import pkg from '../package.json' with { type: 'json' };
import ReactObj from './ReactObj';
import * as decorator from './decorator';
import Store from './Store';

/**
 * 库的基本信息，包含 package.json 中的信息
 */
const info = pkg;

/**
 * bare-store 库的默认导出对象
 * 
 * 这个库提供了一个轻量级的状态管理解决方案，适用于浏览器环境和插件化系统
 * 
 * @example
 * // ES6 导入方式
 * import BareStore from 'bare-store';
 * const { Store, ReactObj } = BareStore;
 * 
 * // 或者直接导入
 * import { Store, ReactObj } from 'bare-store';
 */
export {
    ReactObj,
    Store,
    /**
     * 绑定装饰器集合,也包含单向绑定、双向绑定和解绑函数
     */
    decorator,
    info
};