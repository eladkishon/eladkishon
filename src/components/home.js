import {h} from "hyperapp"

const work = [
    {
        name: "40rty",
        link: "https://40rty.ai",
        role: "Co-founder",
        about: "Makes online stores readable to AI shopping agents, so they find and recommend the right products."
    },
    {
        name: "NomadPoint",
        link: "https://nomadpoint.app",
        role: "Co-founder",
        about: "A travel planner for long, multi-country trips. It keeps flights and stays together and counts your visa days."
    }
];

export default ({posts}) =>

  <div>

      <div class="row buffer-top-half">
          <div class="twelve columns">
              <h1>Hey, I’m Elad. <span class="wave" aria-hidden="true">👋</span></h1>
              <h5>
                  <a href="https://github.com/eladkishon" target="_blank" rel="noopener">Github</a> |{" "}
                  <a href="https://il.linkedin.com/in/elad-keyshawn-a68938119" target="_blank" rel="noopener">LinkedIn</a> |{" "}
                  <a href="mailto:elad@40rty.ai">Email</a>
              </h5>

              <div class="thick-line"></div>
          </div>
      </div>

      <div class="row">
          <div class="twelve columns">
              <p>Software engineer, cyclist and nomad. I live on the road and work from there.</p>
          </div>
      </div>

      <div class="row section">
          <div class="twelve columns">
              <h4>Work</h4>
              {
                  work.map(item =>
                      <div class="entry">
                          <span>{item.role}</span>
                          <h5><a href={item.link} target="_blank" rel="noopener">{item.name}</a></h5>
                          <p>{item.about}</p>
                      </div>
                  )
              }
          </div>
      </div>

      <div class="row section">
          <div class="twelve columns">
              <h4>Posts</h4>
              {
                  posts.length
                      ? posts.map(post =>
                          <div class="entry">
                              <span>{post.date}</span>
                              <h5><a href={post.link} target="_blank" rel="noopener">{post.title}</a></h5>
                          </div>
                      )
                      : <p>I write on <a class="inline" href="https://medium.com/@eladk" target="_blank" rel="noopener">Medium</a>.</p>
              }
          </div>
      </div>

  </div>
