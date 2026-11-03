import React, { useState } from 'react'
import './index.scss'
import work1 from '../../../../assets/visual/work-1.png'
import work2 from '../../../../assets/visual/work-2.png'
import work3 from '../../../../assets/visual/work-3.png'
import work4 from '../../../../assets/visual/work-4.png'
import work5 from '../../../../assets/visual/work-5.png'
import work6 from '../../../../assets/visual/work-6.jpeg'
import work7 from '../../../../assets/visual/work-7.jpeg'
import work8 from '../../../../assets/visual/work-8.mp4'

type GalleryItem = {
  src: string
  type: 'image' | 'video'
}

const isVideoSrc = (src: string) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(src)

const toGalleryItem = (src: string): GalleryItem => ({
  src,
  type: isVideoSrc(src) ? 'video' : 'image',
})

const works: GalleryItem[] = [
  work1,
  work8,
  work2,
  work3,
  work7,
  work4,
  work5,
  work6,
].map(toGalleryItem)

const GalleryMedia: React.FunctionComponent<{
  item: GalleryItem
  className?: string
  alt?: string
  ariaHidden?: boolean
  onClick?: () => void
}> = ({ item, className, alt = '', ariaHidden, onClick }) => {
  if (item.type === 'video') {
    return (
      <video
        className={className}
        src={item.src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        controls={false}
        aria-hidden={ariaHidden}
        aria-label={alt || 'Vídeo do trabalho realizado'}
        onClick={onClick}
      />
    )
  }

  return (
    <img
      className={className}
      src={item.src}
      alt={alt}
      aria-hidden={ariaHidden}
      onClick={onClick}
    />
  )
}

const CarrouselComponent = () => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const loop = [...works, ...works]
  const activeItem = lightboxIndex === null ? null : works[lightboxIndex]

  const closeLightbox = () => setLightboxIndex(null)
  const showPrevious = () => setLightboxIndex((current) => (current === null ? 0 : (current + works.length - 1) % works.length))
  const showNext = () => setLightboxIndex((current) => (current === null ? 0 : (current + 1) % works.length))

  return (
    <section className="portfolio-section">
      <div className="section-heading-row">
        <h3 className="section-title">Trabalhos realizados</h3>
        <span>Galeria</span>
      </div>
      <div className="portfolio-carousel">
        <div className="portfolio-grid">
          {loop.map((item, index) => (
            <GalleryMedia
              key={`${item.src}-${index}`}
              item={item}
              alt={index < works.length ? `Trabalho realizado ${index + 1}` : ''}
              ariaHidden={index >= works.length}
              onClick={() => {
                if (index < works.length) setLightboxIndex(index)
              }}
            />
          ))}
        </div>
      </div>

      {activeItem && (
        <div className="portfolio-lightbox">
          <button className="portfolio-lightbox__close" type="button" onClick={closeLightbox}>Sair</button>
          <button className="portfolio-lightbox__nav portfolio-lightbox__nav--prev" type="button" aria-label="Foto anterior" onClick={showPrevious}>‹</button>
          <GalleryMedia
            className="portfolio-lightbox__image"
            item={activeItem}
            alt="Trabalho realizado ampliado"
          />
          <button className="portfolio-lightbox__nav portfolio-lightbox__nav--next" type="button" aria-label="Próxima foto" onClick={showNext}>›</button>
        </div>
      )}
    </section>
  )
}

export default CarrouselComponent
