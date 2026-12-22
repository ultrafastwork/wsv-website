import newSite from "~/assets/app-new-site.webp";
import bowl from "~/assets/shop-bowl.svg";
import mug from "~/assets/shop-mug.svg";

function Product(props: { image: string; name: string; price: string }) {
	return (
		<div class="flex-1">
			<img
				src={props.image}
				alt=""
				width="200"
				height="170"
				loading="lazy"
				class="w-full rounded-md"
			/>
			<p class="mt-2 flex justify-between text-sm">
				<span>{props.name}</span>
				<span>{props.price}</span>
			</p>
		</div>
	);
}

/** An example of the site the form makes; a picture, so nothing in it is a link. */
function ExampleShop() {
	return (
		<div
			role="img"
			aria-label="The new site open in a browser at http://shop.local"
			class="relative -mt-30 ml-8.5 overflow-hidden rounded-[0.625rem] bg-paper text-paper-ink shadow-window lg:absolute lg:right-0 lg:bottom-10 lg:m-0 lg:w-[39%]"
		>
			<div class="bg-paper-chrome px-3 py-2">
				<p class="flex h-7.5 items-center rounded-full bg-paper px-3.5 text-[0.8125rem]">
					http://<span class="font-semibold">shop.local</span>
				</p>
			</div>
			<div class="px-6 pt-5 pb-6">
				<div class="flex justify-between text-sm">
					<span class="font-semibold">Shop</span>
					<span class="flex gap-3 text-paper-muted">
						<span>Products</span>
						<span>About</span>
						<span>Cart</span>
					</span>
				</div>
				<p class="mt-5.5 mb-4.5 font-display text-[2.125rem] leading-[1.04] font-medium tracking-tight">
					Stoneware for every day
				</p>
				<div class="flex gap-3">
					<Product image={mug} name="Mug" price="$18" />
					<Product image={bowl} name="Bowl" price="$24" />
				</div>
			</div>
		</div>
	);
}

export default function NewSiteForm() {
	return (
		<section class="overflow-hidden bg-band pt-18 text-on-band lg:pt-28">
			<div class="column">
				<h2 class="max-w-190 text-title">
					Prefer a form? Type a name, get a site
				</h2>
				<div class="relative mt-8 pb-14 lg:mt-13 lg:pb-24">
					<div class="overflow-hidden rounded-[0.625rem] border border-screen-edge bg-screen shadow-window lg:w-4/5">
						<img
							src={newSite}
							alt="The New site form in wsv, filled in for a site called shop, listing the folder, database, address and versions it will create"
							width="1240"
							height="925"
							loading="lazy"
							class="-ml-46.5 h-auto w-[56.25rem] max-w-none lg:ml-0 lg:w-full"
						/>
					</div>
					<ExampleShop />
				</div>
			</div>
		</section>
	);
}
