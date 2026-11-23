"use client";

import { useAutoAnimate } from '@formkit/auto-animate/react';

interface AnimatedListProps {
    children: React.ReactNode;
    className?: string;
}

export default function AnimatedList({ children, className = "" }: AnimatedListProps) {
    // Этот хук дает ссылку (ref), которую мы вешаем на контейнер
    const [parent] = useAutoAnimate();

    return (
        <div ref={parent} className={className}>
            {children}
        </div>
    );
}