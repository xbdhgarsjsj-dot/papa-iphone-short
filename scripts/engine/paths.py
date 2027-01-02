"""All locations. Set VIDEO_PROJECT to your project folder; the bundled demo is the default."""
import os
ENGINE = os.path.dirname(os.path.abspath(__file__)); SKILL = os.path.dirname(os.path.dirname(ENGINE)); PROJECT = os.path.abspath(os.environ.get('VIDEO_PROJECT', os.path.join(SKILL, 'demo')))
SFX = os.path.join(SKILL, 'libraries', 'sound_sfx', 'files'); BGM = os.path.join(SKILL, 'libraries', 'bgm_music', 'files'); LOCK = os.path.join(SKILL, 'STYLE_LOCK.json')
proj = lambda *a: os.path.join(PROJECT, *a)
