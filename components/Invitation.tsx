"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { wedding, type Account, type Person } from "@/data/wedding";
import {
  calendarCells,
  ddayLabel,
  formatDot,
  formatKoreanDate,
  formatTime,
  googleCalendarUrl,
  parseWedding,
  weekdayEn,
} from "@/lib/date";

function Heart({ size = 18 }: { size?: number }) {
  return (
    <svg className="heart" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 20.2s-6.6-4.1-9.1-8.1C1.3 9.4 2.3 6.4 5.2 5.7c1.8-.4 3.3.4 4.2 1.8.9-1.4 2.4-2.2 4.2-1.8 2.9.7 3.9 3.7 2.4 6.4-2.5 4-8 8.1-8 8.1z"
      />
    </svg>
  );
}

function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <span />
      <svg width="12" height="12" viewBox="0 0 16 16">
        <path fill="currentColor" d="M8 1.1 9.5 6.5 14.9 8 9.5 9.5 8 14.9 6.5 9.5 1.1 8 6.5 6.5Z" />
      </svg>
      <span />
    </div>
  );
}

function Corners() {
  return (
    <div className="corners" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      <i className="petal" />
      <i className="petal" />
      <i className="petal" />
      <i className="petal" />
      <i className="petal" />
    </div>
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

function PhoneLink({ phone, label }: { phone: string; label: string }) {
  if (!phone) return null;
  return (
    <a className="ghost-link" href={`tel:${phone}`}>
      {label}
    </a>
  );
}

function FamilyLine({ person }: { person: Person }) {
  const hasPhone = Boolean(person.phone || person.fatherPhone || person.motherPhone);
  return (
    <p>
      {person.father} · {person.mother}의 {person.relation} <strong>{person.name}</strong>
      {hasPhone && (
        <span className="family-links">
          <PhoneLink phone={person.fatherPhone} label="아버지" />
          <PhoneLink phone={person.motherPhone} label="어머니" />
          <PhoneLink phone={person.phone} label="연락" />
        </span>
      )}
    </p>
  );
}

export default function Invitation() {
  const [opened, setOpened] = useState(false);
  const [coverOn, setCoverOn] = useState(true);
  const [toast, setToast] = useState("");
  const [progress, setProgress] = useState(0);
  const [today, setToday] = useState<Date | null>(null);
  const [openSide, setOpenSide] = useState<"bride" | "groom" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const event = useMemo(() => parseWedding(wedding.date, wedding.time), []);
  const calendar = useMemo(() => calendarCells(event), [event]);
  const placeQuery = [wedding.venue.name, wedding.venue.address].filter(Boolean).join(" ");
  const coupleTitle = `${wedding.bride.name} ♥ ${wedding.groom.name}`;
  const shareText = `${coupleTitle} 결혼식에 초대합니다. ${formatKoreanDate(event)} ${formatTime(event)}`;

  useEffect(() => {
    setToday(new Date());
  }, []);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("show"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("show");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? window.scrollY / height : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function notify(message: string) {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 1800);
  }

  function openInvite() {
    setOpened(true);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(12);
    window.setTimeout(() => setCoverOn(false), 700);
  }

  async function copy(value: string, message: string) {
    await copyText(value);
    notify(message);
  }

  async function share() {
    const payload = { title: `${coupleTitle}, 결혼합니다`, text: shareText, url: location.href };
    if (navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch {
        return;
      }
    }
    await copy(location.href, "링크를 복사했습니다");
  }

  function toggleSide(side: "bride" | "groom") {
    setOpenSide((current) => (current === side ? null : side));
  }

  const calendarUrl = googleCalendarUrl(
    `${coupleTitle} 결혼식`,
    event,
    `${wedding.venue.name} ${wedding.venue.address}`,
    shareText,
  );

  return (
    <div className={opened ? "stage is-open" : "stage"}>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} />

      {coverOn && (
        <div className={opened ? "cover leave" : "cover"}>
          <button className="cover-hit" type="button" onClick={openInvite} aria-label="청첩장 열기">
            <Corners />
            <Petals />
            <div className="cover-center">
              <p className="cover-kicker">WEDDING DAY</p>
              <div className="cover-names">
                <h1 className="name">{wedding.bride.name}</h1>
                <Heart size={22} />
                <p className="name">{wedding.groom.name}</p>
              </div>
              <p className="cover-date">
                {formatDot(event)} <b>{weekdayEn(event)}</b>
              </p>
              <div className="seal">
                <small>OPEN</small>
                <b>열기</b>
              </div>
              <p className="cover-hint">청첩장을 열어 주세요</p>
            </div>
          </button>
        </div>
      )}

      <main className="card">
        <header className="hero">
          <Corners />
          <Petals />
          <div className="hero-center">
            <p className="eyebrow rise">INVITATION</p>
            <div className="hero-names rise">
              <h1 className="name">{wedding.bride.name}</h1>
              <Heart size={20} />
              <p className="name">{wedding.groom.name}</p>
            </div>
            <p className="phrase rise">우리 결혼합니다</p>
            <p className="when rise">
              {formatKoreanDate(event)}
              <br />
              {formatTime(event)}
            </p>
          </div>
          <div className="scroll-hint" aria-hidden="true">
            <span />
            SCROLL
          </div>
        </header>

        {wedding.letter.length > 0 && (
          <section className="reveal">
            <Divider />
            <p className="eyebrow center">LETTER</p>
            <h2 className="section-title">초대합니다</h2>
            <blockquote className="letter">
              {wedding.letter.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </blockquote>
            <p className="sign">
              {wedding.bride.name} · {wedding.groom.name} 드림
            </p>
          </section>
        )}

        <section className="reveal">
          <Divider />
          <p className="eyebrow center">COUPLE</p>
          <h2 className="section-title">두 사람을 소개합니다</h2>
          <div className="couple">
            <PersonCard person={wedding.bride} />
            <div className="mid">
              <Heart size={16} />
            </div>
            <PersonCard person={wedding.groom} />
          </div>
          <div className="family">
            <FamilyLine person={wedding.bride} />
            <FamilyLine person={wedding.groom} />
          </div>
        </section>

        {wedding.moments.length > 0 && (
          <section className="reveal">
            <Divider />
            <p className="eyebrow center">STORY</p>
            <h2 className="section-title">우리의 시간</h2>
            <div className="timeline">
              {wedding.moments.map((moment) => (
                <article className="moment" key={moment.label}>
                  <b>{moment.label}</b>
                  <p>{moment.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="reveal">
          <Divider />
          <p className="eyebrow center">DATE</p>
          <h2 className="section-title">예식 안내</h2>
          <div className="date-block">
            <strong>{formatKoreanDate(event)}</strong>
            <p>{formatTime(event)}</p>
            <p className="dday">{today ? ddayLabel(event, today) : "\u00a0"}</p>
          </div>
          <div className="calendar" aria-label={`${calendar.year}년 ${calendar.month}월 달력`}>
            <p className="month">
              {calendar.year}. {String(calendar.month).padStart(2, "0")}
            </p>
            <div className="week">
              {"일월화수목금토".split("").map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <div className="days">
              {calendar.cells.map((day, index) => (
                <span key={`${day ?? "empty"}-${index}`} className={day === event.getDate() ? "today" : undefined}>
                  {day ?? ""}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="reveal">
          <Divider />
          <p className="eyebrow center">PLACE</p>
          <h2 className="section-title">오시는 길</h2>
          <div className="place">
            <h3>{wedding.venue.name}</h3>
            {wedding.venue.hall ? <p className="hall">{wedding.venue.hall}</p> : null}
            {wedding.venue.address ? <p className="address">{wedding.venue.address}</p> : null}
            {wedding.venue.address ? (
              <button className="text-btn" type="button" onClick={() => copy(wedding.venue.address, "주소를 복사했습니다")}>
                주소 복사
              </button>
            ) : null}
          </div>
          <div className="actions">
            <a href={`https://map.naver.com/p/search/${encodeURIComponent(placeQuery)}`} target="_blank" rel="noreferrer">
              네이버 지도
            </a>
            <a href={`https://map.kakao.com/link/search/${encodeURIComponent(placeQuery)}`} target="_blank" rel="noreferrer">
              카카오맵
            </a>
            <a href={`tmap://search?name=${encodeURIComponent(wedding.venue.name)}`}>티맵</a>
            <a href={calendarUrl} target="_blank" rel="noreferrer">
              일정 저장
            </a>
          </div>
          {wedding.transport.length > 0 && (
            <ul className="transport">
              {wedding.transport.map((item) => (
                <li key={item.title}>
                  <b>{item.title}</b>
                  <span>{item.body}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {wedding.gallery.length > 0 && (
          <section className="reveal">
            <Divider />
            <p className="eyebrow center">GALLERY</p>
            <h2 className="section-title">사진</h2>
            <div className="gallery">
              {wedding.gallery.map((photo) => (
                <figure key={photo.src}>
                  <img src={photo.src} alt={photo.alt} />
                  {photo.alt ? <figcaption>{photo.alt}</figcaption> : null}
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="reveal">
          <Divider />
          <p className="eyebrow center">GIFT</p>
          <h2 className="section-title">마음 전하실 곳</h2>
          <p className="lead">참석이 어려우신 분들을 위해 마음을 전할 곳을 적어 둡니다. 와 주시는 마음만으로 이미 충분합니다.</p>
          <div className="folds">
            <AccountFold
              title="신부측 계좌"
              open={openSide === "bride"}
              accounts={wedding.accounts.bride}
              onToggle={() => toggleSide("bride")}
              onCopy={(account) =>
                copy(`${account.bank} ${account.number} ${account.holder}`, `${account.holder} 계좌를 복사했습니다`)
              }
            />
            <AccountFold
              title="신랑측 계좌"
              open={openSide === "groom"}
              accounts={wedding.accounts.groom}
              onToggle={() => toggleSide("groom")}
              onCopy={(account) =>
                copy(`${account.bank} ${account.number} ${account.holder}`, `${account.holder} 계좌를 복사했습니다`)
              }
            />
          </div>
        </section>

        <section className="close reveal">
          <Divider />
          <div className="hero-names">
            <p className="name">{wedding.bride.name}</p>
            <Heart size={16} />
            <p className="name">{wedding.groom.name}</p>
          </div>
          <p className="thanks">
            함께해 주셔서 감사합니다
            <br />
            {formatDot(event)}
          </p>
          <button className="share" type="button" onClick={share}>
            청첩장 공유하기
          </button>
        </section>

      </main>

      <div className={toast ? "toast on" : "toast"} role="status">
        {toast}
      </div>
    </div>
  );
}

function PersonCard({ person }: { person: Person }) {
  return (
    <article className="person">
      <div className="avatar">
        {person.photo ? <img src={person.photo} alt={`${person.name} 사진`} /> : person.name}
      </div>
      <p className="role">{person.role}</p>
      <h3>{person.name}</h3>
    </article>
  );
}

function AccountFold({
  title,
  open,
  accounts,
  onToggle,
  onCopy,
}: {
  title: string;
  open: boolean;
  accounts: Account[];
  onToggle: () => void;
  onCopy: (account: Account) => void;
}) {
  return (
    <div className="fold">
      <button className="fold-btn" type="button" aria-expanded={open} onClick={onToggle}>
        <b>{title}</b>
        <span>{open ? "–" : "+"}</span>
      </button>
      {open && (
        <div className="fold-body">
          {accounts.map((account) => (
            <div className="account" key={`${account.bank}-${account.number}`}>
              <p>
                <small>
                  {account.bank} · {account.holder}
                </small>
                <strong>{account.number}</strong>
              </p>
              <button className="copy" type="button" onClick={() => onCopy(account)}>
                복사
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
