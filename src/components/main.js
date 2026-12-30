import {h} from "hyperapp"
import Home from "./home";

// Rendered directly, not by route, so it works at any address the site is served from.
export default ({posts}, {init}) =>

  <div class="container" oncreate={init}>
      <Home posts={posts} />
  </div>
