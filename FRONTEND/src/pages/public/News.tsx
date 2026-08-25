import React, { useState } from 'react';
import {
  Search,
  Newspaper,
  Calendar,
  Clock,
  User,
  ArrowRight,
  X,
  Share2,
  ExternalLink,
  Tag,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { MOCK_NEWS } from '@/data/mockNewsData';
import type { NewsArticle, NewsCategory } from '@/types/news.types';

export const News: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('Todas');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const categories: NewsCategory[] = [
    'Todas',
    'Académico',
    'CEIS',
    'Convocatorias',
    'Facultad',
    'Investigación',
  ];

  const filteredNews = MOCK_NEWS.filter((item) => {
    const matchesCategory =
      selectedCategory === 'Todas' || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const featuredArticle = MOCK_NEWS.find((item) => item.isFeatured);

  const handleShare = (article: NewsArticle) => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.excerpt,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('¡Enlace copiado al portapapeles!');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1c8793]/10 text-[#1c8793] text-xs font-semibold">
          <Newspaper className="w-3.5 h-3.5" />
          <span>Boletín Oficial de Ingeniería de Sistemas</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Noticias y Comunicados
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
          Mantente al día con las decisiones del comité curricular, convocatorias de monitorías,
          fechas límite del SIA y pronunciamientos oficiales del Consejo Estudiantil.
        </p>
      </div>

      {/* Featured Banner (si existe y no hay búsqueda activa) */}
      {!searchTerm && selectedCategory === 'Todas' && featuredArticle && (
        <Card className="relative overflow-hidden bg-gradient-to-br from-[#0f4c81] to-[#1c8793] text-white p-6 sm:p-10 border-0 shadow-xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Destacado
              </span>
              <span className="text-xs text-slate-200">{featuredArticle.category}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
              {featuredArticle.title}
            </h2>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed line-clamp-3">
              {featuredArticle.excerpt}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-2">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-teal-300" />
                {featuredArticle.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-300" />
                {featuredArticle.readTime} de lectura
              </span>
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-teal-300" />
                {featuredArticle.author.name}
              </span>
            </div>
            <div className="pt-3">
              <Button
                onClick={() => setActiveArticle(featuredArticle)}
                className="bg-white text-[#0f4c81] hover:bg-slate-100 font-bold shadow-lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Leer Comunicado Completo
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Controles: Buscador y Filtros */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Barra de Búsqueda */}
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por tema, palabra clave o etiqueta..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl bg-white border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#1c8793]/15 focus:border-[#1c8793]"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <span className="text-xs text-slate-500 font-medium self-end sm:self-center">
            Mostrando <strong>{filteredNews.length}</strong> {filteredNews.length === 1 ? 'noticia' : 'noticias'}
          </span>
        </div>

        {/* Chips de Categorías */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#1c8793] text-white shadow-md shadow-[#1c8793]/25'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid de Noticias */}
      {filteredNews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews.map((news) => (
            <Card
              key={news.id}
              className="flex flex-col justify-between hover:border-[#1c8793]/40 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer group"
              onClick={() => setActiveArticle(news)}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="primary">{news.category}</Badge>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                    <Clock className="w-3 h-3" /> {news.readTime}
                  </span>
                </div>

                <h3 className="font-bold text-slate-800 text-base group-hover:text-[#1c8793] transition-colors leading-snug">
                  {news.title}
                </h3>

                <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                  {news.excerpt}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {news.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md"
                    >
                      <Tag className="w-2.5 h-2.5 text-slate-400" /> {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {news.date}
                </span>
                <span className="font-semibold text-[#1c8793] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Leer más <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
          <Newspaper className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 text-base">No se encontraron comunicados</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            No hay noticias que coincidan con los filtros seleccionados o el término de búsqueda.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('Todas');
            }}
            className="mt-4"
          >
            Limpiar Filtros
          </Button>
        </div>
      )}

      {/* Modal de Lectura Completa */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <Badge variant="primary">{activeArticle.category}</Badge>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                  {activeArticle.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span>📅 {activeArticle.date}</span>
                  <span>⏱️ {activeArticle.readTime} de lectura</span>
                  <span>✍️ {activeArticle.author.name} ({activeArticle.author.role})</span>
                </div>
              </div>
              <button
                onClick={() => setActiveArticle(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              <p className="font-medium text-slate-900 text-base leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {activeArticle.excerpt}
              </p>

              <div>{activeArticle.content}</div>

              {/* Links adicionales si existen */}
              {activeArticle.links && activeArticle.links.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Enlaces y Documentos Adjuntos
                  </h4>
                  <div className="flex flex-col gap-2">
                    {activeArticle.links.map((lnk) => (
                      <a
                        key={lnk.label}
                        href={lnk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#1c8793] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {lnk.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Share2 className="w-4 h-4" />}
                onClick={() => handleShare(activeArticle)}
              >
                Compartir
              </Button>
              <Button variant="primary" size="sm" onClick={() => setActiveArticle(null)}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default News;
