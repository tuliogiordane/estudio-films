# uso (em remotion/): bash scripts/montar-entrega.sh <entry> <composicao> <pasta-out> <nome>
# Um render por vez (--concurrency=2), BT.709 yuv420p crf 16 teto 12M, -14 LUFS em duas passagens,
# capa (quadro 0) embutida como attached_pic e versao -leve < 25 MB. Base: out/ep14/_montar.sh.
set -e
ENTRY=$1; COMP=$2; DIR=$3; NOME=$4
ocupado() { powershell -NoProfile -Command "@(Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { \$_.CommandLine -match 'remotion-cli.js.* render ' }).Count" | tr -d '\r '; }
while [ "$(ocupado)" != "0" ]; do sleep 30; done
mkdir -p $DIR
npx remotion render $ENTRY $COMP $DIR/bruto.mp4 --concurrency=2 --gl=angle --crf=14 --jpeg-quality=95 --log=error
echo "render pronto"
cd $DIR
ffmpeg -y -loglevel error -i bruto.mp4 -frames:v 1 -vf "scale=in_range=full:out_range=full" -q:v 2 $NOME-capa.jpg
M=$(ffmpeg -hide_banner -i bruto.mp4 -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1)
g() { echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
LN="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
ffmpeg -y -loglevel error -i bruto.mp4 \
  -vf "scale=in_range=auto:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv" \
  -c:v libx264 -preset slow -crf 16 -maxrate 12M -bufsize 24M -color_range tv -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -af "$LN" -ar 48000 -c:a aac -b:a 192k sem-capa.mp4
ffmpeg -y -loglevel error -i sem-capa.mp4 -i $NOME-capa.jpg -map 0 -map 1 -c copy -disposition:v:1 attached_pic -movflags +faststart $NOME.mp4
mkdir -p ../../_to_delete && mv -f sem-capa.mp4 ../../_to_delete/$NOME-sem-capa.mp4
ffmpeg -y -loglevel error -i $NOME.mp4 -i $NOME-capa.jpg -map 0:v:0 -map 0:a:0 -map 1:v:0 \
  -filter:v:0 scale=720:1280 -c:v:0 libx264 -preset slow -crf 24 -maxrate 2500k -bufsize 5000k -pix_fmt:v:0 yuv420p \
  -colorspace:v:0 bt709 -color_primaries:v:0 bt709 -color_trc:v:0 bt709 -c:a aac -b:a 128k -c:v:1 copy -disposition:v:1 attached_pic -movflags +faststart $NOME-leve.mp4
for f in $NOME.mp4 $NOME-leve.mp4; do
  echo "== $f $(stat -c %s $f) bytes"
  ffprobe -v error -show_entries stream=codec_name,pix_fmt,color_range,color_space,width,height:stream_disposition=attached_pic:format=duration,bit_rate -of compact $f
  ffmpeg -hide_banner -i $f -map 0:a:0 -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
done
