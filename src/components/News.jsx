import { useEffect, useRef, useState } from "react";
import { PortableText } from "@portabletext/react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { setPageMeta, resetPageMeta } from "../meta.js";
import { parseYouTubeId } from "../youtube.js";

function formatDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const portableTextComponents = {
  types: {
    image: ({ value }) =>
      value?.url ? (
        <figure className="post-image">
          <img
            src={`${value.url}?w=1200&auto=format`}
            alt={value.alt || ""}
            loading="lazy"
          />
          {value.caption && <figcaption>{value.caption}</figcaption>}
        </figure>
      ) : null,
    videoFile: ({ value }) =>
      value?.url ? (
        <figure className="post-video">
          <video controls preload="metadata">
            <source src={value.url} />
            Tu navegador no soporta vídeo.
          </video>
          {value.caption && <figcaption>{value.caption}</figcaption>}
        </figure>
      ) : null,
    youtubeEmbed: ({ value }) => {
      const id = parseYouTubeId(value?.url);
      return id ? (
        <figure className="post-video post-youtube">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title={value.caption || "Vídeo de YouTube"}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
          {value.caption && <figcaption>{value.caption}</figcaption>}
        </figure>
      ) : null;
    },
    interviewQA: ({ value }) => (
      <div className="interview-qa">
        <p className="interview-question">
          <strong>P.</strong> {value.question}
        </p>
        <p className="interview-answer">
          <strong>R.</strong> {value.answer}
        </p>
      </div>
    ),
  },
};

function PostDetails({ post }) {
  return (
    <>
      {post.cover && (
        <div
          className="post-cover"
          role="img"
          aria-label={post.cover.alt || ""}
          style={{
            backgroundImage: `url(${
              post.cover.url.includes("cdn.sanity.io")
                ? `${post.cover.url}?w=600&h=340&fit=crop&auto=format`
                : post.cover.url
            })`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
      )}

      <div className="post-card-content">
        <span
          className={`tag ${
            post.type === "articulo"
              ? "art-tag"
              : post.type === "entrevista"
                ? "interview-tag"
                : ""
          }`}
        >
          {post.type === "articulo"
            ? "Artículo"
            : post.type === "entrevista"
              ? "Entrevista"
              : "Noticia"}
        </span>


        <h3>{post.title}</h3>

        <p>{post.excerpt}</p>

        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </div>
    </>
  );
}

export default function News({ posts, loaded, preview = false }) {
  const params = useParams();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (active) dialogRef.current?.showModal();
  }, [active]);

  useEffect(() => {
    if (preview) return;
    if (active) {
      setPageMeta({
        title: active.title,
        description: active.excerpt,
        image: active.cover?.url
          ? active.cover.url.includes("cdn.sanity.io")
            ? `${active.cover.url}?w=1200&h=630&fit=crop&fm=jpg&q=80`
            : active.cover.url
          : "https://www.acizamora.org/logo.png",
        url: `https://www.acizamora.org/noticias/${active.slug || ""}`,
      });
    } else {
      resetPageMeta();
    }
    return () => resetPageMeta();
  }, [active, preview]);

  useEffect(() => {
    if (preview || !loaded) return;
    const slug = params.slug;
    if (slug) {
      const post = posts.find((item) => item.slug === slug);
      if (post) {
        setActive(post);
      } else {
        navigate("/noticias", { replace: true });
      }
    } else {
      setActive(null);
      dialogRef.current?.close();
    }
  }, [params.slug, loaded, posts, navigate, preview]);

  const visiblePosts = preview
    ? posts.slice(0, 3)
    : posts.filter((post) => filter === "all" || post.type === filter);
  const Container = preview ? "div" : "section";

  return (
    <Container
      id="noticias"
      className={preview ? "home-updates-column" : "band"}
    >
      <div className="wrap">
        {preview ? (
          <h2>Últimas noticias y artículos</h2>
        ) : (
          <h1 className="page-title">Noticias y artículos</h1>
        )}
        {!preview && (
          <p className="lead">
            Lo que pasa en la asociación y lo que escribimos las familias y
            colaboradores.
          </p>
        )}
        {!preview && (
          <div className="chips" role="group" aria-label="Filtrar">
            {[
              ["all", "Todo"],
              ["noticia", "Noticias"],
              ["articulo", "Artículos"],
              ["entrevista", "Entrevistas"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div className="goals" id="posts">
          {loaded && posts.length === 0 && (
            <p>No hay publicaciones disponibles.</p>
          )}
          {loaded &&
            !preview &&
            posts.length > 0 &&
            visiblePosts.length === 0 && (
              <p>No hay publicaciones de este tipo.</p>
            )}
          {visiblePosts.map((post) => (
            <button
              type="button"
              className="card post"
              key={post.id}
              onClick={() => {
                if (post.slug) navigate(`/noticias/${post.slug}`);
                else setActive(post);
              }}
            >
              <PostDetails post={post} />
            </button>
          ))}
        </div>
        {preview && (
          <Link className="btn alt preview-link" to="/noticias">
            Ver todas las publicaciones
          </Link>
        )}
        <dialog
          ref={dialogRef}
          onClose={() => {
            if (!preview) navigate("/noticias");
            else setActive(null);
          }}
        >
  {active && (
    <>
      <button
        type="button"
        className="dialog-close"
        aria-label="Cerrar publicación"
        onClick={() => dialogRef.current.close()}
      >
        &times;
      </button>

      <div className="dialog-content">
        {active.cover && (
          <figure className="dialog-cover">
            <img
              src={
                active.cover.url.includes("cdn.sanity.io")
                  ? `${active.cover.url}?w=1200&h=630&fit=crop&fm=jpg&q=80`
                  : active.cover.url
              }
              alt={active.cover.alt || ""}
            />
          </figure>
        )}

        <div className="dialog-inner">
          <span
            className={`tag ${
              active.type === "articulo"
                ? "art-tag"
                : active.type === "entrevista"
                  ? "interview-tag"
                  : ""
            }`}
          >
            {active.type === "articulo"
              ? "Artículo"
              : active.type === "entrevista"
                ? "Entrevista"
                : "Noticia"}
          </span>


          <h3>{active.title}</h3>

          <p className="note">
            {formatDate(active.date)}
          </p>

          {active.body?.length > 0 && (
            <div className="dialog-body">
              <PortableText
                value={active.body}
                components={portableTextComponents}
              />
            </div>
          )}
        </div>
      </div>
    </>
  )}
</dialog>
      </div>
    </Container>
  );
}
