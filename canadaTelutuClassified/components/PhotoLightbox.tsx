"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import styles from './PhotoLightbox.module.css';

interface PhotoLightboxProps {
    images: string[];
    initialIndex: number;
    isOpen: boolean;
    onClose: () => void;
}

const PhotoLightbox: React.FC<PhotoLightboxProps> = ({ images, initialIndex, isOpen, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [isMounted, setIsMounted] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        if (isOpen) {
            setIsMounted(true);
            setCurrentIndex(initialIndex);
            // Disable body scroll
            document.body.style.overflow = 'hidden';
        } else {
            const timer = setTimeout(() => setIsMounted(false), 300);
            document.body.style.overflow = '';
            return () => clearTimeout(timer);
        }
    }, [isOpen, initialIndex]);

    const resetTransform = useCallback(() => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    }, []);

    useEffect(() => {
        resetTransform();
    }, [currentIndex, resetTransform]);

    const handleClose = useCallback(() => {
        onClose();
    }, [onClose]);

    // Handle Keyboard Events
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;
            if (e.key === 'Escape') handleClose();
            if (e.key === 'ArrowLeft' && images.length > 1) {
                setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
            }
            if (e.key === 'ArrowRight' && images.length > 1) {
                setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, images.length, handleClose]);

    const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.5, 5));
    const handleZoomOut = () => setScale((prev) => {
        const nextScale = Math.max(prev - 0.5, 1);
        if (nextScale === 1) setPosition({ x: 0, y: 0 });
        return nextScale;
    });

    const handleMouseDown = (e: React.MouseEvent) => {
        if (scale === 1) return;
        setIsDragging(true);
        setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        setPosition({
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y
        });
    };

    const handleMouseUp = () => setIsDragging(false);

    const handleWheel = (e: React.WheelEvent) => {
        if (e.deltaY < 0) handleZoomIn();
        else handleZoomOut();
    };

    if (!isMounted && !isOpen) return null;

    return (
        <div 
            className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ''}`} 
            onClick={handleClose}
            onWheel={handleWheel}
        >
            <div className={styles.container} onClick={(e) => e.stopPropagation()}>
                {/* Close Button */}
                <button className={styles.closeBtn} onClick={handleClose} aria-label="Close Preview">
                    <X size={24} />
                </button>

                {/* Counter */}
                {images.length > 1 && (
                    <div className={styles.counter}>
                        {currentIndex + 1} / {images.length}
                    </div>
                )}

                {/* Navigation Buttons */}
                {images.length > 1 && (
                    <>
                        <button 
                            className={`${styles.navBtn} ${styles.prevBtn}`}
                            onClick={() => setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))}
                            aria-label="Previous Image"
                        >
                            <ChevronLeft size={32} />
                        </button>
                        <button 
                            className={`${styles.navBtn} ${styles.nextBtn}`}
                            onClick={() => setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))}
                            aria-label="Next Image"
                        >
                            <ChevronRight size={32} />
                        </button>
                    </>
                )}

                {/* Main Content Area */}
                <div 
                    className={styles.imageWrapper}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    style={{
                        transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                        transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                    }}
                >
                    <img 
                        ref={imgRef}
                        src={images[currentIndex]} 
                        alt={`Listing Image ${currentIndex + 1}`}
                        className={styles.mainImage}
                        draggable={false}
                    />
                </div>

                {/* Zoom Controls Overlay */}
                <div className={styles.controls}>
                    <button 
                        className={styles.controlBtn} 
                        onClick={handleZoomOut} 
                        disabled={scale <= 1}
                        title="Zoom Out"
                    >
                        <ZoomOut size={20} />
                    </button>
                    <span className={styles.zoomLabel}>{Math.round(scale * 100)}%</span>
                    <button 
                        className={styles.controlBtn} 
                        onClick={handleZoomIn} 
                        disabled={scale >= 5}
                        title="Zoom In"
                    >
                        <ZoomIn size={20} />
                    </button>
                    <button 
                        className={styles.controlBtn} 
                        onClick={resetTransform} 
                        title="Reset View"
                        aria-label="Reset Zoom and Pan"
                    >
                        <RotateCcw size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PhotoLightbox;
