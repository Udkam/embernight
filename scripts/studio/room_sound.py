"""Parallel room microphones for the new acoustic performances.

A single close-miked plate transient was limiting the other wooden strokes
to -44 dB RMS. These sends retain the uncompressed mic; there is no new
oscillator, sample, post-quantisation, or second runtime music clock.
"""
import numpy as np

# Target on the microphone return, maximum gain, compressed contribution.
# The dry part of each score is intentionally absent; let dialogue breathe.
SENDS={
  'postOars': {'GM-StylePerc':(-29,10,.77),'BassoonStac':(-28,6,.64)},
  'postFlood':{'Timpani':(-26,11,.77),'ContrabassSpic':(-27,6,.63),'FHornStac':(-29,6,.63)},
  'paneOars':{'ContrabassPizz':(-27,5,.59)},
  'paneFlood':{'GM-StylePerc':(-28,8,.66)},
  'teaOars':{'GM-StylePerc':(-26,9,.76),'ViolaEnsSpic':(-28,6,.63)},
  'teaFlood':{'Timpani':(-27,10,.72)},
  'lungOars':{'GM-StylePerc':(-29,10,.82),'Timpani':(-25,13,.87),'TromboneStac':(-29,10,.71)},
  'lionOars':{'GM-StylePerc':(-24,9,.77),'Timpani':(-25,9,.82)},
  'lionFlood':{'GM-StylePerc':(-30,15,.8),'ContrabassSpic':(-26,9,.68)},
  'seedOars':{'GM-StylePerc':(-28,8,.68)},
  'seedFlood':{'Timpani':(-28,10,.63)},
}


def reinforce(part,instrument,signal):
    send=SENDS.get(part,{}).get(instrument.removesuffix('.sfz'))
    if not send:return signal
    target,cap,wet=send
    # One detector for both channels. 8 ms windows with a 94 ms release
    # are circular: a ringing last note must duck the start of the loop.
    n=signal.shape[1];step=384;pad=(-n)%step
    tiles=np.pad(signal,((0,0),(0,pad)),mode='wrap').reshape(2,-1,step)
    peaks=20*np.log10(np.maximum(np.abs(tiles).max(axis=(0,2)),1.e-6))
    drive=min(cap,target-10*np.log10(float(np.mean(signal*signal))+1.e-15)+2)
    reduction=np.maximum(0,peaks+drive+10)*.739
    envelope=np.zeros_like(reduction);tail=0.
    for i in range(-94,len(reduction)):
        tail=max(float(reduction[i]),tail*.919)
        if i>=0:envelope[i]=tail
    # Start reducing one block before the loudest point. Transients still
    # get their own dry path. Never normalise a silent interval on its own.
    weights=np.power(10,(drive-np.maximum(envelope,np.roll(envelope,-1)))/20)
    gain=np.interp(np.arange(n,dtype=np.float32)/step,np.arange(len(weights)+1),
                   np.append(weights,weights[0])).astype(np.float32)
    return signal*((1-wet)+gain*wet)
