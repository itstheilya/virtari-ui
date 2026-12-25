# Title

<p align="center"><strong>bold</strong> <em>italic</em> <u>under</u> <s>strike</s> <code>code</code> <sub>sub</sub> <sup>sup</sup> <a href="https://example.org/a?b=1">link</a></p>

<span data-color="red">red</span> <mark>hi</mark> <span data-mention="u7" data-trigger="@">**@Ada**</span> <span data-comment="c1">no<span data-comment="c2">te</span></span><span data-comment="c2"> <span style="font-size:24px">bi</span></span><span style="font-size:24px">g</span> <span style="font-family:Georgia">serif</span> <span style="text-transform:uppercase">UP</span> <span data-block="{&quot;type&quot;:&quot;math&quot;,&quot;text&quot;:&quot;x^2&quot;}">x^2</span> <span data-color="#3366ff">hex</span>

<h4 data-indent="1">Four</h4>

###### Six

- a
    - b
        1. deep
- c
3. one

    inside

4. two
- [x] done
- [ ] todo
    - [x] deep

> _line_ one
> line two

> [!WARNING]
> Careful

> [!IMPORTANT]
> Note

<details open data-group="g1">
<summary>Open me</summary>

inside one

</details>

<details data-group="g1">
<summary>Closed</summary>

p1

- li

<details open>
<summary>nested</summary>

```js
x
```

</details>

</details>

```ts
const a = 1;
	indented();

```

---

<figure data-width="small"><img src="https://example.org/a.png" alt="Alt text" data-aspect-ratio="1.5"><figcaption>A caption</figcaption></figure>

![](https://example.org/b.png)

<!-- block:{"id":"n30","type":"video","text":"","src":"https://example.org/v.mp4","poster":"https://example.org/p.jpg"} -->

<!-- block:{"id":"n31","type":"embed","text":"","src":"https://www.youtube.com/embed/x"} -->

<!-- embed:poll {"question":"Why?","options":["a","b"]} -->

<!-- block:{"id":"n33","type":"file","text":"report.pdf","src":"https://example.org/report.pdf","bytes":1234} -->

<!-- block:{"id":"n34","type":"math","text":"E = mc^2"} -->

<!-- block:{"id":"n35","type":"toc","text":""} -->

<!-- block:{"id":"n36","type":"tabs","text":"","items":[{"id":"t1","title":{"text":"One"},"body":{"text":"First body","marks":[{"type":"bold","start":0,"end":5}]}},{"id":"t2","title":{"text":"Two"},"body":{"text":"Second"}}]} -->

<!-- block:{"id":"n37","type":"steps","text":"","items":[{"id":"s1","title":{"text":"Step A"},"body":{"text":"Do A"}},{"id":"s2","title":{"text":"Step B"},"body":{"text":"Do B"}}]} -->

<!-- block:{"id":"n38","type":"carousel","text":"","items":[{"id":"k1","image":{"src":"https://example.org/1.png","alt":"one","aspectRatio":2}},{"id":"k2","body":{"text":"Words"}}]} -->

<table><colgroup><col style="width:120px"><col style="width:240px"><col style="width:90px"></colgroup><thead><tr><th>H1</th><th>H2</th><th>H3</th></tr></thead><tbody><tr><td colspan="2" data-color="yellow" style="background-color:#fef08a"><strong>wide</strong></td><td style="text-align:center">x</td></tr><tr><th rowspan="2">tall</th><td>m</td><td style="background-color:#aabbcc">n</td></tr><tr><td>o</td><td>p</td></tr></tbody></table>

<p data-indent="2" align="justify">end</p>
