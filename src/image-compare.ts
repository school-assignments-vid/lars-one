import { gsap } from "gsap";
import styles from "./styles/image-compare.scss?inline";

const template = document.createElement("template");
template.innerHTML = `
  <style>${styles}</style>
  <div class="image-comparer">
    <div class="comparer-image comparer-before">
      <img id="before-img" alt="Before" />
    </div>
    <div class="comparer-image comparer-after">
      <img id="after-img" alt="After" />
    </div>
    <div class="comparer-slider-handle"></div>
  </div>
`;

export class ImageCompare extends HTMLElement {
  private _container!: HTMLElement;
  private _beforeImageWrapper!: HTMLElement;
  private _sliderHandle!: HTMLElement;
  private _beforeImage!: HTMLImageElement;
  private _afterImage!: HTMLImageElement;

  private isDragging = false;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot!.appendChild(template.content.cloneNode(true));

    this._container = this.shadowRoot!.querySelector(".image-comparer")!;
    this._beforeImageWrapper =
      this.shadowRoot!.querySelector(".comparer-before")!;
    this._sliderHandle = this.shadowRoot!.querySelector(
      ".comparer-slider-handle"
    )!;
    this._beforeImage = this.shadowRoot!.querySelector("#before-img")!;
    this._afterImage = this.shadowRoot!.querySelector("#after-img")!;
  }

  connectedCallback() {
    this._beforeImage.src = this.getAttribute("before-src") || "";
    this._afterImage.src = this.getAttribute("after-src") || "";

    this.initEvents();
  }

  private initEvents(): void {
    this._container.addEventListener("mousedown", this.startDragging.bind(this));
    this._container.addEventListener(
      "touchstart",
      this.startDragging.bind(this),
      { passive: true }
    );

    window.addEventListener("mouseup", this.stopDrag.bind(this));
    window.addEventListener("touchend", this.stopDrag.bind(this));
    window.addEventListener("mousemove", this.onDrag.bind(this));
    window.addEventListener("touchmove", this.onDrag.bind(this), {
      passive: true,
    });
  }

  private startDragging(event: MouseEvent | TouchEvent): void {
    event.preventDefault();
    this.isDragging = true;

    const clientX =
      "touches" in event ? event.touches[0].clientX : event.clientX;
    const _containerRect = this._container.getBoundingClientRect();
    const xPosition = clientX - _containerRect.left;
    this.moveSliderSmooth(xPosition);
  }

  private stopDrag(): void {
    this.isDragging = false;
  }

  private onDrag(event: MouseEvent | TouchEvent): void {
    if (!this.isDragging) return;
    const clientX =
      "touches" in event ? event.touches[0].clientX : event.clientX;
    const _containerRef = this._container.getBoundingClientRect();
    let xPosition = clientX - _containerRef.left;

    xPosition = Math.max(0, Math.min(xPosition, _containerRef.width));

    this.moveSliderSmooth(xPosition);
  }

  private moveSliderSmooth(xPosition: number): void {
    const _containerWidth = this._container.getBoundingClientRect().width;
    let percentage = (xPosition / _containerWidth) * 100;

    percentage = Math.max(0, Math.min(100, percentage));

    /**
     * I'm leaving this code commented out in case a min and max for the
     * percentage is ever needed. I'll likely keep it disabled permanently
     * just to show that the option exists.
     *
     * If you actually want to enable this functionality though,
     * then just uncomment the lines below.
     */
    // if (percentage > 90) percentage = 90;
    // if (percentage < 10) percentage = 10;

    gsap.to(this._sliderHandle, {
      left: `${percentage}%`,
      duration: 0.2,
      ease: "power2.out",
    });

    gsap.to(this._beforeImageWrapper, {
      width: `${percentage}%`,
      duration: 0.2,
      ease: "power2.out",
    });
  }
}

customElements.define("image-compare", ImageCompare);
