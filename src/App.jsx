import React, { useState, useEffect, useRef } from 'react'
import './index.css'

function App() {
  const animals = ['🦛', '🐈', '🐶', '🐰', '🐼', '🐻', '🦊', '🐷', '🐨', '🐯', '🐹', '🦁', '🐸', '🐵', '🐥'];
  const [activeTab, setActiveTab] = useState('home'); // home, invite, gallery, map, rsvp
  const [love, setLove] = useState(50);
  const [hunger, setHunger] = useState(50);
  const [isBeeping, setIsBeeping] = useState(false);
  const [charPos, setCharPos] = useState({ x: 0, y: 0 });
  const [charDir, setCharDir] = useState(1); // 1: right, -1: left
  const [isEating, setIsEating] = useState(false);
  const [isHappy, setIsHappy] = useState(false);

  // Wandering logic
  useEffect(() => {
    const moveInterval = setInterval(() => {
      if (activeTab === 'home' && !isEating && !isHappy && petIcon !== '🥚' && !isNaming) {
        setCharPos(prev => {
          let nextX = prev.x + (Math.random() * 20 - 10) * charDir;
          if (nextX > 40) { setCharDir(-1); nextX = 40; }
          if (nextX < -40) { setCharDir(1); nextX = -40; }
          return { ...prev, x: nextX };
        });
      }
    }, 1000);
    return () => clearInterval(moveInterval);
  }, [activeTab, charDir, isEating, isHappy]); // dependencies left minimal for interval 

  const [exp, setExp] = useState(0);
  const [level, setLevel] = useState(1);
  const [dialog, setDialog] = useState("알을 품어주세요!");
  const [petIcon, setPetIcon] = useState('🥚');
  const [nickname, setNickname] = useState('');
  const [isNaming, setIsNaming] = useState(false);
  const [tempName, setTempName] = useState('');

  // Experience and Leveling
  useEffect(() => {
    if (exp >= 100) {
      setLevel(prev => prev + 1);
      setExp(0);

      if (level === 1 && petIcon === '🥚') { // Only hatch if it's still an egg
        const randomAnimal = animals[Math.floor(Math.random() * animals.length)];
        setPetIcon(randomAnimal);
        setIsNaming(true);
        setDialog("새 친구가 태어났어요!");
      } else {
        setDialog("레벨 업! ❤️");
        setTimeout(() => setDialog("무럭무럭 자라요"), 2000);
      }
    }
  }, [exp, level, petIcon]);

  const triggerBeep = () => {
    setIsBeeping(true);
    setTimeout(() => setIsBeeping(false), 150);
  };

  const handleFeed = () => {
    if (isNaming) return;
    if (isEating) return;
    triggerBeep();
    setIsEating(true);

    if (petIcon === '🥚') {
      setDialog("알은 아직 먹을 수 없어요..");
    } else {
      setHunger(prev => Math.min(100, prev + 25));
      setExp(prev => prev + 15);
      setDialog("맛있어! 🐟");
    }

    setTimeout(() => {
      setIsEating(false);
      if (petIcon !== '🥚') {
        setDialog(Math.min(100, hunger + 25) < 30 ? "배고파요!" : "배불러요!");
      } else {
        setDialog("가까이 와봐요..");
      }
    }, 2000);
  };

  const handlePet = () => {
    if (isNaming) return;
    if (isHappy) return;
    triggerBeep();
    setIsHappy(true);

    if (petIcon === '🥚') {
      setExp(100); // 1번 쓰다듬기로 즉시 부화
      setDialog("앗, 금이 가요! ⚡");
    } else {
      setLove(prev => Math.min(100, prev + 10));
      setExp(prev => prev + 35);
      setDialog("부비부비~ ❤️");
    }

    setTimeout(() => {
      setIsHappy(false);
      if (petIcon !== '🥚') {
        setDialog("기분이 좋아요!");
      }
    }, 2000);
  };

  const tabs = ['home', 'invite', 'gallery', 'map', 'rsvp', 'guestbook'];
  const cycleTab = () => {
    if (isNaming) return;
    triggerBeep();
    if (petIcon === '🥚') {
      setDialog("먼저 알을 부화시켜주세요!");
      setTimeout(() => setDialog("쓰다듬어주세요!"), 2000);
      return;
    }
    const currentIndex = tabs.indexOf(activeTab);
    const nextIndex = (currentIndex + 1) % tabs.length;
    setActiveTab(tabs[nextIndex]);
  };

  const handleNameSubmit = () => {
    if (tempName.trim().length > 0) {
      triggerBeep();
      setNickname(tempName.trim());
      setIsNaming(false);
      setDialog(`안녕, ${tempName.trim()}!`);
    }
  };

  const renderCharacter = () => {
    return (
      <div className={`character-container ${isEating && petIcon !== '🥚' ? 'eating-fish' : ''} ${isHappy && petIcon !== '🥚' ? 'petting-nuzzle' : ''} ${isHappy && petIcon === '🥚' ? 'egg-shake' : ''}`} style={{
        transform: `translateX(${petIcon === '🥚' || isNaming ? 0 : charPos.x}px)`,
        transition: 'transform 1s linear'
      }}>
        {isEating && petIcon !== '🥚' && <div className="falling-fish">🐟</div>}
        <div className={`character ${charDir === -1 && !isNaming && petIcon !== '🥚' ? 'flip' : ''}`}>
          {isHappy && petIcon !== '🥚' && <span className="action-emoji">❤️</span>}
          <div
            style={{
              fontSize: petIcon === '🥚' ? '48px' : '44px',
              display: 'inline-block',
              transition: 'all 0.3s',
              filter: petIcon === '🦛' ? 'sepia(1) saturate(5) hue-rotate(240deg) brightness(0.9)' : 'none'
            }}
            className={isHappy && petIcon !== '🥚' ? 'happy-bounce' : ''}
          >
            {petIcon}
          </div>
        </div>
      </div>
    );
  };

  const [guestbook, setGuestbook] = useState([
    { icon: '🦛', name: '쭁', message: '우리 결혼해요!' },
    { icon: '🐈', name: '꾱', message: '축하해주세요~' }
  ]);
  const [guestMsg, setGuestMsg] = useState('');

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        if (isNaming) {
          return (
            <div className="lcd-content">
              <div className="status-item pixel-text small" style={{ marginBottom: '5px' }}>
                이름을 지어주세요!
              </div>
              <div className="character-stage">
                {renderCharacter()}
              </div>
              <div style={{ marginTop: '10px', display: 'flex', gap: '5px' }}>
                <input
                  type="text"
                  maxLength={3}
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  style={{ width: '60px', fontFamily: 'var(--font-pixel)', textAlign: 'center', fontSize: '14px', border: '2px solid var(--pixel-dark)', background: 'var(--pixel-light)' }}
                  placeholder="3글자"
                />
                <button className="pixel-btn-small" onClick={handleNameSubmit} style={{ marginTop: '0' }}>결정</button>
              </div>
            </div>
          );
        }
        return (
          <div className="lcd-content">
            <div className="status-item pixel-text small" style={{ marginBottom: '5px' }}>
              LV.{level} {petIcon === '🥚' ? '알' : `${nickname}의 방`}
            </div>
            <div className="character-stage">
              {renderCharacter()}
            </div>
            <div className="dialog-box" style={{ marginTop: '10px' }}>
              <div className="pixel-text">{dialog}</div>
            </div>
          </div>
        );
      case 'invite':
        return (
          <div className="lcd-content">
            <div className="pixel-text large">초대합니다</div>
            <div className="pixel-text">2026.05.23</div>
            <div className="pixel-text" style={{ marginTop: '10px', color: '#ff4d4d', fontSize: '10px' }}>꼭 와주실거죠?</div>
          </div>
        );
      case 'gallery':
        return (
          <div className="lcd-content">
            <div className="pixel-text large">우리 사진</div>
            <div className="photo-placeholder"></div>
            <div className="pixel-text" style={{ marginTop: '5px', fontSize: '10px' }}>다음 [B]</div>
          </div>
        );
      case 'map':
        return (
          <div className="lcd-content">
            <div className="pixel-text large">오시는 길</div>
            <div className="pixel-text">그랜드 컨벤션</div>
            <div className="pixel-text" style={{ color: '#4d4dff', fontSize: '10px' }}>[지도 보기]</div>
          </div>
        );
      case 'rsvp':
        return (
          <div className="lcd-content">
            <div className="pixel-text large">참석 여부</div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="pixel-btn-small" onClick={() => setDialog("곧 만나요!")}>갈게요</button>
              <button className="pixel-btn-small" onClick={() => setDialog("아쉬워요..")}>못가요</button>
            </div>
          </div>
        );
      case 'guestbook':
        return (
          <div className="lcd-content" style={{ justifyContent: 'flex-start', padding: '8px 5px' }}>
            <div className="pixel-text" style={{ marginBottom: '8px', fontWeight: 'bold' }}>방명록</div>

            <div className="guestbook-list">
              {guestbook.map((entry, idx) => (
                <div key={idx} className="guestbook-entry">
                  <span style={{ fontSize: '14px' }}>{entry.icon}</span>
                  <span className="pixel-text small" style={{ fontWeight: 'bold' }}>{entry.name}:</span>
                  <span className="pixel-text small" style={{ wordBreak: 'break-all' }}>{entry.message}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '3px', width: '100%', marginTop: 'auto', paddingTop: '5px', alignItems: 'center', position: 'relative', zIndex: 30 }}>
              <span style={{ fontSize: '14px' }}>{petIcon}</span>
              <input
                type="text"
                maxLength={10}
                value={guestMsg}
                onChange={(e) => setGuestMsg(e.target.value)}
                style={{ flex: 1, minWidth: 0, fontFamily: 'var(--font-pixel)', fontSize: '12px', border: '2px solid var(--pixel-dark)', background: 'var(--pixel-light)', padding: '6px' }}
                placeholder="축하메세지"
              />
              <button
                className="pixel-btn-small"
                style={{ padding: '6px 8px', whiteSpace: 'nowrap' }}
                onClick={() => {
                  if (guestMsg.trim() === '') return;
                  triggerBeep();
                  setGuestbook(prev => [...prev, { icon: petIcon, name: nickname || '익명', message: guestMsg }]);
                  setGuestMsg('');
                  setDialog("작성 완료!");
                }}
              >
                등록
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`tamagotchi-container ${isBeeping ? 'beep-flash' : ''}`}>
      <div className="status-bar-container">
        <div className="status-item">애정 {love}</div>
        <div className="status-item">포만 {hunger}</div>
        <div className="status-item">경험 {exp}</div>
      </div>

      <div className="device-screen-outer">
        <div className="lcd-screen">
          <div className="menu-bar top">
            <div className={`menu-icon ${activeTab === 'home' ? 'active' : ''}`}>🏠</div>
            <div className={`menu-icon ${activeTab === 'invite' ? 'active' : ''}`}>💌</div>
            <div className={`menu-icon ${activeTab === 'gallery' ? 'active' : ''}`}>🖼️</div>
            <div className={`menu-icon ${activeTab === 'map' ? 'active' : ''}`}>📍</div>
            <div className={`menu-icon ${activeTab === 'rsvp' ? 'active' : ''}`}>📅</div>
            <div className={`menu-icon ${activeTab === 'guestbook' ? 'active' : ''}`}>📝</div>
          </div>

          {renderContent()}

          <div className="exp-bar-container">
            <div className="exp-bar-fill" style={{ width: `${exp}%` }}></div>
          </div>
        </div>
      </div>

      <div className="controls">
        <div className="btn-group">
          <button className="btn feed-btn" onClick={handleFeed}>밥주기</button>
        </div>
        <div className="btn-group">
          <button className="btn nav-btn" onClick={cycleTab}>메뉴</button>
        </div>
        <div className="btn-group">
          <button className="btn pet-btn" onClick={handlePet}>쓰다듬기</button>
        </div>
      </div>
    </div>
  )
}

export default App
